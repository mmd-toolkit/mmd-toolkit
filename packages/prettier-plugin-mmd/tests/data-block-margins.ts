import { load } from "js-yaml"
import { leadingSpaces } from "./db-values.ts"

/**
 * Exposes the formatter's permitted changes of a data block without changing
 * the raw texts. The formatter moves every line of a multi-line block by the
 * same number of spaces, sets a comment line to the margin of the next line of
 * text, except in an agentflow diagram (`commentsKeepDepth`), puts a closing
 * `}` that stands on a line of its own at the column of its statement, in
 * spaces, puts a `}` that follows text on a line of its own, prints a block of
 * one line with one space inside each end, and prints a block of one line that
 * is too long on lines, one entry on each (docs/flowchart.md, Data blocks); it
 * also drops the spaces and tabs after
 * the `{` of a block of several lines, and in a sequence diagram (`tabsIndent`)
 * turns the tabs that indent a line into spaces (docs/sequence.md, Multi-line
 * values); it changes the spaces and tabs around the entries of a block where
 * the YAML of the block stays the same (see `withSpacingOf`); every other
 * character stays. The same
 * list holds the directives, of which the formatter moves the lines after the
 * first where all of them start with `*` (docs/flowchart.md, Directives; see
 * `isDirectiveMove`). A text that is not such a change stays as it is, so that
 * the comparison reports it.
 */
export function dataBlockEmbeddedForFormattingComparison(
  before: readonly string[],
  after: readonly string[],
  tabsIndent = false,
  commentsKeepDepth = false,
): readonly string[] {
  return after.map((value, index) => {
    const previous = before[index]
    if (previous === undefined) return value
    const written =
      tabsIndent && previous.startsWith("@{")
        ? indentedWithSpaces(previous)
        : previous
    return isAllowedMove(withSpacingOf(written, value), value) &&
      !(commentsKeepDepth && movesCommentsApart(written, value))
      ? previous
      : value
  })
}

/**
 * The block `before` of the formatter's input with the text of each row, or of
 * the inside of a block of one line, as `after` spaces it, where the two hold
 * the same characters apart from spaces and tabs, each row has the same YAML
 * comment, and mermaid.js would load the same YAML from both blocks. A row
 * keeps its indentation, which
 * `isAllowedMove` compares. `before` as it is otherwise.
 */
function withSpacingOf(before: string, after: string): string {
  if (!before.startsWith("@{") || !after.startsWith("@{")) return before
  if (!isSameYaml(before, after)) return before
  if (!before.includes("\n")) {
    if (!after.startsWith("@{ ") || !after.endsWith(" }")) return before
    const inside = after.slice("@{ ".length, -" }".length)
    // One space stands inside each end, and no more.
    if (trimSpacesAndTabs(inside) !== inside) return before
    const written = before.slice("@{".length, -"}".length)
    const start = afterSpacesAndTabs(written, 0)
    let end = written.length
    while (written[end - 1] === " " || written[end - 1] === "\t") end--
    // The ends stay as written, for `isPaddedOneLine` to compare.
    return squeezed(inside) === squeezed(written)
      ? `@{${written.slice(0, start)}${inside}${written.slice(end)}}`
      : before
  }
  const printed = after.split("\n")
  return before
    .split("\n")
    .map((row, index) => {
      // A line of only spaces and tabs that is printed empty becomes empty.
      if (index > 0 && squeezed(row) === "" && printed[index] === "") return ""
      const margin = marginOf(row)
      const text = printed[index]?.slice(marginOf(printed[index]).length)
      return index > 0 &&
        squeezed(row) === squeezed(text ?? "}") &&
        commentOf(row) === commentOf(text ?? "")
        ? margin + (text ?? "")
        : row
    })
    .join("\n")
}

/**
 * The YAML comment of a row without the spaces and tabs that end it, or "": a
 * `#` at the start of the row or after a space or a tab, outside a quoted
 * scalar. A quote starts a scalar where only spaces and tabs stand between it
 * and the start of the row or one of `:`, `,`, `{`, `[`, `-`, and `?`.
 */
function commentOf(row: string): string {
  let quote = ""
  let last = ""
  for (let index = 0; index < row.length; index++) {
    const character = row[index]
    if (quote !== "") {
      if (quote === '"' && character === "\\") index++
      else if (character === quote) {
        if (quote === "'" && row[index + 1] === "'") index++
        else quote = ""
      }
    } else if (
      character === "#" &&
      (index === 0 || row[index - 1] === " " || row[index - 1] === "\t")
    ) {
      let end = row.length
      while (row[end - 1] === " " || row[end - 1] === "\t") end--
      return row.slice(index, end)
    } else if (
      (character === '"' || character === "'") &&
      (last === "" || ":,{[-?".includes(last))
    ) {
      quote = character
    }
    if (character !== " " && character !== "\t") last = character
  }
  return ""
}

/** The text without the spaces and tabs at its ends. */
function trimSpacesAndTabs(text: string): string {
  const start = afterSpacesAndTabs(text, 0)
  let end = text.length
  while (end > start && (text[end - 1] === " " || text[end - 1] === "\t")) end--
  return text.slice(start, end)
}

/** The text without its spaces and tabs. */
function squeezed(text: string): string {
  return text.split(" ").join("").split("\t").join("")
}

/**
 * Whether two blocks hold the same YAML as mermaid.js reads it: the text of a
 * block of one line between `{` and `}` on lines of their own, and the text of
 * a block of several lines as it is. False where either is no YAML.
 */
function isSameYaml(first: string, second: string): boolean {
  const [a, b] = [first, second].map(loadedYaml)
  return a !== undefined && a === b
}

/**
 * The text as mermaid.js hands it to YAML: between a `"` and the next one, each
 * line break with the whitespace after it is `<br/>`.
 */
function withBreaksInQuotes(text: string): string {
  const parts = text.split('"')
  return parts
    .map((part, index) => {
      if (index % 2 === 0 || index === parts.length - 1) return part
      const [first, ...rows] = part.split("\n")
      return rows.reduce(
        (read, row, at) =>
          row.trimStart() === "" && at < rows.length - 1
            ? read
            : `${read}<br/>${row.trimStart()}`,
        first,
      )
    })
    .join('"')
}

/** The YAML value of a data block as JSON, or undefined where it is none. */
function loadedYaml(block: string): string | undefined {
  const inside = withBreaksInQuotes(block.slice(2, -1))
  try {
    return JSON.stringify(
      load(inside.includes("\n") ? `${inside}\n` : `{\n${inside}\n}`),
    )
  } catch {
    return undefined
  }
}

/** The text with the tabs that indent its later lines turned into spaces. */
function indentedWithSpaces(text: string): string {
  return text
    .split("\n")
    .map((row, index) => {
      const margin = marginOf(row).length
      return index === 0 ? row : " ".repeat(margin) + row.slice(margin)
    })
    .join("\n")
}

/**
 * Whether the first line of a block is as written, or lost the spaces and tabs
 * after its `{`.
 */
function isOpeningLine(before: string, after: string): boolean {
  let end = before.length
  while (before[end - 1] === " " || before[end - 1] === "\t") end--
  return (
    after === before ||
    (after === before.slice(0, end) && before[end - 1] === "{")
  )
}

/** Whether a row is a `}` with only spaces before it. */
function isSpacesThenBrace(row: string): boolean {
  return row.slice(leadingSpaces(row)) === "}"
}

/** Whether a row holds only spaces, or nothing. */
function isBlank(row: string): boolean {
  return leadingSpaces(row) === row.length
}

/** Whether a row is a comment line of mermaid.js, which it removes. */
function isCommentRow(row: string): boolean {
  const text = row.slice(marginOf(row).length)
  return text.startsWith("%%") && text.length > 2 && !text.includes("%%{")
}

/**
 * Whether the closing `}` alone on the last row has only spaces before it, no
 * more than the shallowest row that holds text other than a comment line: the
 * whitespace before it is a line of the text that a literal scalar reads, so a
 * deeper one, or one with a tab, cannot be replaced by the indentation of the
 * statement.
 */
function isShallowCloser(rows: readonly string[], closing: number): boolean {
  const row = rows[closing]
  const before = leadingSpaces(row)
  let shallowest = Infinity
  for (let index = 1; index < closing; index++) {
    if (!isBlank(rows[index]) && !isCommentRow(rows[index]))
      shallowest = Math.min(shallowest, leadingSpaces(rows[index]))
  }
  return before <= shallowest
}

/**
 * Whether `after` is the block `before` of one line with the spaces and tabs
 * at the ends of its inside replaced by one space each: `@{ ` (see `openerOf`
 * for the head with directives) and ` }` around
 * the same inside, which holds something other than spaces and tabs, or, for a
 * block of nothing but spaces and tabs, `@{}`, and `@{ }` in a sequence
 * diagram. The formatter leaves a block as written that touches another block,
 * which this function cannot tell from the text alone, and one of a diagram
 * type that is not padded.
 */
function isPaddedOneLine(before: string, after: string): boolean {
  const head = openerOf(before)
  if (head === undefined || !before.endsWith("}")) return false
  const inside = before.slice(head.end, -1)
  // Blocks that the formatter leaves as written: with a separator inside, and
  // with a document marker or a directive mark of YAML at the first column of
  // what mermaid.js reads, which a space before it would turn into a string.
  if (
    before.includes("\u2028") ||
    before.includes("\u2029") ||
    startsAsYamlMark(withoutDirectives(inside))
  )
    return false
  let start = 0
  let end = inside.length
  while (start < end && (inside[start] === " " || inside[start] === "\t"))
    start++
  while (end > start && (inside[end - 1] === " " || inside[end - 1] === "\t"))
    end--
  return start < end
    ? after === `${head.opener} ${inside.slice(start, end)} }`
    : after === `${head.opener}}` || after === "@{ }"
}

/** The text without the directives, `%%{` to the next `}%%`, that it holds. */
function withoutDirectives(text: string): string {
  const start = text.indexOf("%%{")
  const end = text.indexOf("}%%", start)
  return start === -1 || end === -1
    ? text
    : withoutDirectives(text.slice(0, start) + text.slice(end + "}%%".length))
}

/**
 * Whether a text starts with a document marker of YAML followed by a space, a
 * tab, or nothing, or with the mark of a directive of YAML.
 */
function startsAsYamlMark(text: string): boolean {
  if (text.startsWith("%")) return true
  return (
    (text.startsWith("---") || text.startsWith("...")) &&
    (text.length === 3 || text[3] === " " || text[3] === "\t")
  )
}

/**
 * Whether `after` is `before` with the `}` that follows the text of its last
 * row on a row of its own. The spaces and tabs before the `}` may go only from
 * a block without a literal or folded scalar, and a block with `|+` or `>+`,
 * which keeps every line break at its end, keeps its `}`.
 */
function isCloserOnItsOwnRow(before: string, after: string): boolean {
  const rows = before.split("\n")
  const last = rows.at(-1)!
  if (
    !last.endsWith("}") ||
    isSpacesThenBrace(last) ||
    before.includes("|+") ||
    before.includes(">+") ||
    after.split("\n").length !== rows.length + 1
  )
    return false
  let text = last.slice(0, -1)
  if (!before.includes("|") && !before.includes(">"))
    while (text.endsWith(" ") || text.endsWith("\t")) text = text.slice(0, -1)
  return isAllowedMove([...rows.slice(0, -1), text, "}"].join("\n"), after)
}

/** The offset of the first character at or after `from` that is not a space or a tab. */
function afterSpacesAndTabs(text: string, from: number): number {
  let position = from
  while (text[position] === " " || text[position] === "\t") position++
  return position
}

/**
 * The offsets in `before` of the `,` that `after` has dropped, when `after` is
 * the block `before` of one line printed on lines: `@{`, at least two entries
 * with one on each row, all rows as deep, and a `}` alone on the last row. The
 * YAML of the two blocks is the same, so that no key and no value changes. The
 * characters of each entry other than its spaces and tabs stand in `before` in
 * order, with nothing
 * between two entries but spaces and tabs around one `,`, and nothing before
 * the first entry or after the last but spaces and tabs: the formatter changes
 * the whitespace, the line breaks and the `,` between the entries and nothing
 * else (docs/flowchart.md, Data blocks). Whether such a `,` separates entries
 * and not the text of a string is what the fixtures check by mermaid.js; this
 * function compares characters. Undefined when `after` is not such a block.
 */
export function splitSeparatorOffsets(
  before: string,
  after: string,
): readonly number[] | undefined {
  if (!before.startsWith("@{") || !before.endsWith("}")) return undefined
  if (before.includes("\n") || before.includes("\r")) return undefined
  if (!isSameYaml(before, after)) return undefined
  const rows = after.split("\n")
  if (rows.length < 4 || rows[0] !== "@{" || !isSpacesThenBrace(rows.at(-1)!))
    return undefined
  const entries = rows.slice(1, -1)
  const margin = leadingSpaces(entries[0])
  if (
    margin === 0 ||
    entries.some(
      (row) =>
        leadingSpaces(row) !== margin || isBlank(row) || row !== row.trimEnd(),
    )
  )
    return undefined
  const separators: number[] = []
  let position = afterSpacesAndTabs(before, "@{".length)
  for (const [index, row] of entries.entries()) {
    const end = endOfSpaced(before, position, row.slice(margin))
    if (end === undefined) return undefined
    position = afterSpacesAndTabs(before, end)
    if (index === entries.length - 1) break
    if (before[position] !== ",") return undefined
    separators.push(position)
    position = afterSpacesAndTabs(before, position + ",".length)
  }
  return position === before.length - "}".length ? separators : undefined
}

/**
 * The offset in `text` after the characters of `entry` other than its spaces
 * and tabs, which stand in their order from `from` with only spaces and tabs
 * between them, or undefined where they do not.
 */
function endOfSpaced(
  text: string,
  from: number,
  entry: string,
): number | undefined {
  let position = from
  for (const character of squeezed(entry)) {
    position = afterSpacesAndTabs(text, position)
    if (text[position] !== character) return undefined
    position++
  }
  return position
}

/**
 * The `@`, the directives, and the `{` that open a block, with nothing else
 * between them, and the offset after the `{`; undefined where anything but
 * spaces, tabs, and directives stands between the `@` and the `{`. A directive
 * that is not closed ends before the `{`. The
 * formatter prints the head of a JSON table of a use case diagram so
 * (docs/usecase.md, JSON tables).
 */
function openerOf(block: string): { opener: string; end: number } | undefined {
  if (!block.startsWith("@")) return undefined
  let opener = "@"
  let position = afterSpacesAndTabs(block, "@".length)
  while (block.startsWith("%%{", position)) {
    const close = block.indexOf("}%%", position)
    const end =
      close === -1
        ? block.indexOf("{", position + "%%{".length)
        : close + "}%%".length
    if (end === -1) return undefined
    opener += block.slice(position, end).trimEnd()
    position = afterSpacesAndTabs(block, end)
  }
  return block[position] === "{"
    ? { opener: `${opener}{`, end: position + 1 }
    : undefined
}

/**
 * Whether `after` is the directive `before` with the lines after its first
 * placed at one level: each starts with spaces or tabs and then `*` and keeps
 * its text and what it has beyond the start that they all share, after a level
 * that is the same on each. A `}%%` alone on its line has only spaces and tabs
 * before it, however many.
 */
export function isDirectiveMove(before: string, after: string): boolean {
  const rowsBefore = before.split("\n")
  const rowsAfter = after.split("\n")
  if (rowsBefore.length !== rowsAfter.length || rowsBefore[0] !== rowsAfter[0])
    return false
  const rows: { margin: string; printed: string }[] = []
  for (let index = 1; index < rowsBefore.length; index++) {
    const margin = marginOf(rowsBefore[index])
    const written = rowsBefore[index].slice(margin.length)
    const printed = marginOf(rowsAfter[index])
    if (written !== rowsAfter[index].slice(printed.length)) return false
    if (index === rowsBefore.length - 1 && written === "}%%") continue
    if (!written.startsWith("*")) return false
    rows.push({ margin, printed })
  }
  let shared = rows.at(0)?.margin ?? ""
  for (const { margin } of rows)
    while (!margin.startsWith(shared)) shared = shared.slice(0, -1)
  const levels = rows.map(({ margin, printed }) => {
    const beyond = margin.slice(shared.length)
    return printed.endsWith(beyond)
      ? printed.slice(0, printed.length - beyond.length)
      : undefined
  })
  return levels.every((level) => level !== undefined && level === levels[0])
}

/** The spaces and tabs that start `line`. */
function marginOf(line: string): string {
  let end = 0
  while (line[end] === " " || line[end] === "\t") end++
  return line.slice(0, end)
}

/**
 * Whether `after` is `before` with its lines moved by one number of spaces:
 * the same rows, the same first row, the same text in each row that holds
 * text, a blank row as wide as the move leaves it (empty where it leaves none),
 * and a closing `}` alone on its row in both, with spaces before it that are
 * no wider than the shallowest row with text (see `isShallowCloser`).
 */
function isAllowedMove(before: string, after: string): boolean {
  if (before === after) return true
  if (before.startsWith("%%{")) return isDirectiveMove(before, after)
  const head = openerOf(before)
  if (head !== undefined && head.opener.length !== head.end)
    return isAllowedMove(head.opener + before.slice(head.end), after)
  if (!before.includes("\n") && !after.includes("\n"))
    return isPaddedOneLine(before, after)
  if (splitSeparatorOffsets(before, after) !== undefined) return true
  if (isCloserOnItsOwnRow(before, after)) return true
  const rowsBefore = before.split("\n")
  const rowsAfter = after.split("\n")
  if (
    rowsBefore.length !== rowsAfter.length ||
    !isOpeningLine(rowsBefore[0], rowsAfter[0])
  )
    return false
  const closing = rowsBefore.length - 1
  const closesAlone =
    isSpacesThenBrace(rowsBefore[closing]) &&
    isSpacesThenBrace(rowsAfter[closing])
  const body = closesAlone ? closing : rowsBefore.length
  if (
    closesAlone &&
    !(
      isShallowCloser(rowsBefore, closing) &&
      isShallowCloser(rowsAfter, closing)
    )
  )
    return false
  let shift: number | undefined
  for (let index = 1; index < body; index++) {
    const written = rowsBefore[index]
    const printed = rowsAfter[index]
    if (isCommentRow(written)) continue
    if (isBlank(written) && isBlank(printed)) continue
    if (
      isBlank(written) !== isBlank(printed) ||
      written.slice(leadingSpaces(written)) !==
        printed.slice(leadingSpaces(printed))
    )
      return false
    const rowShift = leadingSpaces(printed) - leadingSpaces(written)
    shift ??= rowShift
    if (rowShift !== shift) return false
  }
  if (shift === undefined) return false
  if (!areAllowedComments(rowsBefore, rowsAfter, body, shift)) return false
  for (let index = 1; index < body; index++) {
    const written = rowsBefore[index]
    const printed = rowsAfter[index]
    if (!isBlank(written)) continue
    const width = written.length === 0 ? 0 : Math.max(0, written.length + shift)
    if (printed.length !== width) return false
  }
  return true
}

/**
 * Whether each comment line before `body` keeps its text and is moved with the
 * block, by `shift`, or has the margin of the next printed line of text, or of
 * the last one where none follows.
 */
function areAllowedComments(
  rowsBefore: readonly string[],
  rowsAfter: readonly string[],
  body: number,
  shift: number,
): boolean {
  const texts = rowsAfter
    .slice(0, body)
    .flatMap((row, index) =>
      index > 0 && !isBlank(row) && !isCommentRow(row) ? [index] : [],
    )
  return rowsBefore.slice(0, body).every((written, index) => {
    if (index === 0 || !isCommentRow(written)) return true
    const printed = rowsAfter[index]
    const margin = leadingSpaces(printed)
    const text = written.slice(marginOf(written).length)
    if (printed.slice(margin) !== text) return false
    const next = texts.find((line) => line > index) ?? texts.at(-1)!
    return (
      margin - leadingSpaces(written) === shift ||
      margin === leadingSpaces(rowsAfter[next])
    )
  })
}

/**
 * Whether a comment line of the block is moved by another number of spaces
 * than the first line of text.
 */
function movesCommentsApart(before: string, after: string): boolean {
  const rowsAfter = after.split("\n")
  const shifts = before.split("\n").flatMap((row, index) => {
    if (index === 0 || isBlank(row) || isSpacesThenBrace(row)) return []
    const shift = leadingSpaces(rowsAfter[index] ?? "") - leadingSpaces(row)
    return [{ comment: isCommentRow(row), shift }]
  })
  const text = shifts.find(({ comment }) => !comment)
  return shifts.some(({ comment, shift }) => comment && shift !== text?.shift)
}
