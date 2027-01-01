import { parse, traverseNodes } from "@mmd-toolkit/parser"
import type { AtomLayout } from "./atoms.ts"
import { minOf, readOnceEach } from "./collections.ts"
import { lineEndOf, lineStartOf } from "./kept-lines.ts"
import { keptAsWritten } from "./layout.ts"
import { shortestNumber } from "./number-form.ts"
import type { Source } from "./source.ts"
import { writtenWithRespellings } from "./spelling.ts"
import { removeQuoteMarks } from "./tag-attributes.ts"
import {
  createSource,
  findDirectiveRangeStartingAt,
  findTokensBetween,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  isWordCharacter,
  readDiagramText,
  skipRemoved,
  textRead,
  textReadBeforeLineRule,
  readOffsetBeforeLineRule,
} from "./source.ts"

/**
 * The diagram types whose accessibility lines the oldest version that counts
 * reads with a lexer built with jison, and the pinned version with a grammar
 * that ends the value before a `%%` or at the end of its line. Both lexers
 * take what follows `accTitle`, `\s*`, `:`, and `\s*` up to the end of the
 * line as the value, a `%%` included, and the whitespace after an empty `:`
 * reaches over the line breaks (see `isReadAsAccValueByOlderVersions`).
 */
export const diagramTypesWithJisonAccessibilityLines: ReadonlySet<string> =
  new Set(["gitGraph", "pie"])

/** The statements of a body that have a `type`, as far as this module reads them. */
interface BodyItem {
  readonly type: string
  readonly range: readonly [number, number]
  readonly value?: unknown
}

/** A statement of a body with the texts that mermaid.js ignores after it. */
interface BodyStatement extends BodyItem {
  /** The kind of a text that mermaid.js ignores, which stands as a statement. */
  readonly kind?: string
  readonly textAfter?: readonly {
    readonly kind?: string
    readonly range: readonly [number, number]
  }[]
}

/**
 * The statements kept as written, those read as values by 10.9.8, those kept
 * to their end for an empty value in the tree, and where the text that is kept
 * to its end starts (see `findKeptTailStart`).
 */
const joinedBySource = new WeakMap<
  Source,
  Record<"kept" | "values" | "paired", ReadonlySet<BodyItem>> & {
    readonly tailStart: number | undefined
    readonly markerTaken: number
  }
>()

/**
 * Whether the statement is read by a version that counts as the value of an
 * `accTitle:` or an `accDescr:` that has none before it. Their lexer, built
 * with jison, takes `accTitle`, `\s*`, `:`, and `\s*` before it reads the
 * value, so the whitespace after an empty `:` includes the line breaks, and
 * the value is the first line that holds more than whitespace once mermaid.js
 * has removed the directives and the comment lines. Where the next statement
 * starts on that line, its text is the title or the description there, so it
 * stays as written. The pinned
 * grammar ends the value at the end of its line and reads the next line as a
 * statement (docs/pie.md, Accessibility lines). Only a pie chart and a gitGraph
 * are read so by a version that counts: the other diagram types whose grammar
 * ends the value at the end of its line have no such version.
 *
 * Statements paired with an empty value in the tree stay as written too.
 * Only the actual reading decides whether a later line of `%%` can be a
 * value (`onlyReadLines`).
 */
export function isReadAsAccValueByOlderVersions(
  source: Source,
  statement: BodyItem,
  { onlyReadLines = false }: { onlyReadLines?: boolean } = {},
): boolean {
  if (!diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)) {
    return false
  }
  return joinedOf(source)[onlyReadLines ? "values" : "kept"].has(statement)
}

/**
 * Whether `offset` stands on the line that 10.9.8 reads as an accessibility
 * value, after `statement`. That version reads a comment there as a part of
 * the value, so the space before it stays as written (docs/compatibility.md,
 * Accessibility lines that the oldest version reads to the end).
 */
export function isOnAccValueLine(
  source: Source,
  statement: BodyItem,
  offset: number,
): boolean {
  return (
    isReadAsAccValueByOlderVersions(source, statement, {
      onlyReadLines: true,
    }) &&
    !readByOldestVersion(source, statement.range[0], offset).includes("\n")
  )
}

/**
 * Where a comment starts that follows `statement` after spaces, tabs, and
 * directives on the line of an accessibility value (see `isOnAccValueLine`), or
 * undefined where there is none or it touches the statement. The statement
 * stays as written up to there.
 */
export function findSpacedValueComment(
  source: Source,
  statement: BodyItem,
): number | undefined {
  let [, end] = statement.range
  while (isSpaceOrTab(source.text.charAt(end - 1))) end--
  let offset = end
  for (;;) {
    const directive = findDirectiveRangeStartingAt(source, offset)
    if (directive !== undefined) offset = directive[1]
    else if (isSpaceOrTab(source.text.charAt(offset))) offset++
    else break
  }
  return offset > end &&
    source.text.startsWith("%%", offset) &&
    !source.text.startsWith("%%{", offset) &&
    isOnAccValueLine(source, statement, offset)
    ? offset
    : undefined
}

/**
 * Whether a statement that is kept for an accessibility value is kept to its
 * end: one paired with an empty value in the tree. Of any other, only the first
 * line stays as written (see `keepValueLine`).
 */
export function isKeptToItsEnd(source: Source, statement: BodyItem): boolean {
  return joinedOf(source).paired.has(statement)
}

/**
 * Where the text of a pie chart or a gitGraph that stays as written to its end
 * starts (docs/compatibility.md, Accessibility lines that the oldest version
 * reads to the end): the end of the last statement, with the forms after it,
 * before the first place that 10.9.8 reads in other units than the pinned
 * grammar, or the start of the diagram where there is none. Those places are a
 * directive that one removal leaves, a hidden yaml block that leaves a string
 * or a section open, a string closed at an escaped quote, and an empty
 * accessibility line that takes as its value the first line of a
 * statement over several lines.
 */
export function findKeptTailStart(source: Source): number | undefined {
  return diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)
    ? joinedOf(source).tailStart
    : undefined
}

/**
 * The start of the first line that holds a directive once the directives are
 * removed, as of `%%{%%{x}%%y}%%`, or Infinity. 10.9.8 removes such a
 * directive too: `%%{`, whitespace, and a word character, so that `%%{}%%` is
 * none.
 */
function findLeftDirectiveLine(source: Source): number {
  const { text, offsetOf } = readDiagramText(source)
  for (
    let at = text.indexOf("%%{");
    at >= 0;
    at = text.indexOf("%%{", at + 1)
  ) {
    let word = at + 3
    while (word < text.length && isWhitespace(text.charAt(word))) word++
    if (isWordCharacter(text[word])) {
      return offsetOf(text.lastIndexOf("\n", at) + 1)
    }
  }
  return Infinity
}

/**
 * Where the hidden yaml block starts that begins on the line of a `title` of a
 * pie chart, as of `title---`, or Infinity. 10.9.8 reads its `---` as the
 * title. A gitGraph has no title in that version.
 */
function findTitleMarker(source: Source, item: BodyStatement): number {
  if (
    item.type !== "PieTitleStatement" ||
    // 10.9.8 reads a line with a `%%` before the keyword as a comment.
    readLineUpTo(source, item.range[0]).includes("%%")
  )
    return Infinity
  const block = item.textAfter?.find(
    ({ kind, range }) =>
      kind === "yaml-block" &&
      !readByOldestVersion(source, item.range[0], range[0]).includes("\n"),
  )
  return block?.range[0] ?? Infinity
}

/**
 * Where the first hidden yaml block of `blocks` starts whose `---` 10.9.8 does
 * not read as the marker, or Infinity. That version takes the line as the value
 * where it is the first one after the `:` of an empty accessibility line, which
 * ends at `from`. It reads the line as a comment where a `%%` stays before the
 * `---`.
 */
function findTakenMarker(
  source: Source,
  blocks: BodyStatement["textAfter"],
  from: number | undefined,
): number {
  const block = blocks?.find(
    ({ kind, range }) =>
      kind === "yaml-block" &&
      ((from !== undefined &&
        !readByOldestVersion(source, from, range[0])
          .trimStart()
          .includes("\n")) ||
        readLineUpTo(source, range[0]).includes("%%")),
  )
  return block?.range[0] ?? Infinity
}

/**
 * What 10.9.8 reads where a comparison starts: at a hidden yaml block that
 * leaves a string, an `accDescr {` block or an `options` section open at its
 * end, or at one before the first statement, also where nothing is open. It is
 * the title and the description that are drawn, the strings left open, and what
 * follows the end of each section, or all of the text from a block before the
 * first statement; with the start of the first such block. Or undefined. That
 * version reads the diagram as text, in one reading, from the first block whose
 * `---` it does not read as the marker.
 */
function findOpenYaml(
  source: Source,
  from: number,
):
  | {
      readonly start: number
      readonly title: string | undefined
      readonly description: string | undefined
      /** The last `title` line of a pie chart, which is drawn. */
      readonly heading: string | undefined
      readonly strings: readonly string[]
      readonly ends: readonly string[]
      /** The content of each string that is drawn, from `start` on, in order. */
      readonly quoted: readonly string[]
      /** Which of the labels of a pie chart are the first with their content. */
      readonly firstLabels: readonly boolean[]
    }
  | undefined {
  if (from === Infinity) return undefined
  const blocks = yamlBlocksOf(source).filter(([start]) => start >= from)
  if (blocks.length === 0) return undefined
  const text = readByOldestVersion(source, from, source.text.length)
  const { strings, sections } = findStringsOfOldestVersion(
    text,
    source.root.body.type === "GitgraphDiagram",
    () => text,
  )
  const isGitgraph = source.root.body.type === "GitgraphDiagram"

  let first: number | undefined
  /** What follows each open section, and each open string, by its start. */
  const ends = new Map<number, string>()
  const open = new Map<number, string>()
  for (const [start, end] of blocks) {
    const opened = readByOldestVersion(source, from, start).length
    const past = readByOldestVersion(source, from, end).length
    for (const [opening, closing] of sections) {
      if (opening >= past || closing <= past || ends.has(opening)) continue
      first ??= start
      ends.set(opening, readStatements(text.slice(closing), isGitgraph).others)
    }
    for (const [opening, closing] of strings) {
      if (opening < opened || opening >= past) continue
      if (closing !== -1 && closing < past) continue
      first ??= start
      open.set(
        opening,
        text.slice(opening, closing === -1 ? text.length : closing + 1),
      )
    }
  }
  // Before the first statement, `from` also starts a reading of the header `:`
  // of a gitGraph and of what follows it, which formatting removes or moves
  // (docs/gitgraph.md, Header). The rest of that reading is compared too: a
  // later title can overwrite the one that took a statement.
  if (isBeforeStatements(source, from)) {
    first ??= from
    ends.set(-1, readStatements(text, isGitgraph).others)
  }
  if (first === undefined) return undefined
  const { title, description, heading } = readStatements(text, isGitgraph)
  const contents = strings
    .filter(([opening]) => !(isGitgraph && isMessage(text, opening)))
    .map(([opening, closing]) =>
      text.slice(opening + 1, closing === -1 ? text.length : closing),
    )
  return {
    start: first,
    title,
    description,
    heading,
    strings: [...open.values()],
    ends: [...ends.values()],
    // A pie chart draws the first of the values with one label.
    quoted: isGitgraph ? contents : [...new Set(contents)],
    firstLabels: isGitgraph ? [] : findFirstOfEach(contents),
  }
}

/** Whether no statement of the diagram starts before `offset`. */
function isBeforeStatements(source: Source, offset: number): boolean {
  const { body } = source.root
  const items = "body" in body ? (body.body as readonly BodyStatement[]) : []
  const first = items.find(({ type }) => !type.endsWith("IgnoredText"))
  return first === undefined || offset < first.range[0]
}

/**
 * What 10.9.8 reads from `text`, which starts outside a string: the title and
 * the description for accessibility, of which the last of each is drawn, and
 * the rest without the comments and without the whitespace outside strings,
 * which formatting changes.
 */
function readStatements(
  text: string,
  isGitgraph: boolean,
): {
  readonly title: string | undefined
  readonly description: string | undefined
  readonly heading: string | undefined
  readonly others: string
} {
  let title: string | undefined,
    description: string | undefined,
    heading: string | undefined
  let others = ""
  let index = 0
  while (index < text.length) {
    if (isGitgraph && startsOptions(text, index)) {
      const end = endOfOptions(text, index)
      // The JSON of the section is read without its whitespace.
      for (const character of text.slice(index, end))
        if (!isWhitespace(character)) others += character
      index = end
      continue
    }
    // The `:` and the number of a pie value are one token, so no comment
    // starts at its last digit, as of `:1%%`.
    const valueEnd = isGitgraph ? index : endOfPieValue(text, index)
    if (valueEnd > index) {
      for (const character of text.slice(index, valueEnd))
        if (!isWhitespace(character)) others += character
      index = valueEnd
      continue
    }
    const past = endOfQuoteless(text, index, isGitgraph)
    if (past > index) {
      const statement = text.slice(index, past)
      const word = statement.slice(0, 8).toLowerCase()
      if (word === "acctitle") title = readAccValue(statement)
      // A block with only whitespace sets no description.
      else if (word === "accdescr")
        description = readAccValue(statement) || description
      else if (word.startsWith("title")) {
        heading = collapseWhitespace(statement.trim())
        others += heading
      }
      index = past
    } else if (text[index] === '"') {
      const close = text.indexOf('"', index + 1)
      const end = close === -1 ? text.length : close + 1
      others += text.slice(index, end)
      index = end
    } else {
      const character = text.charAt(index)
      if (!isWhitespace(character)) others += character
      index++
    }
  }
  return { title, description, heading, others }
}

/**
 * The value of an accessibility statement as 10.9.8 gives it, written after a
 * `:` or between braces.
 */
function readAccValue(statement: string): string {
  const rest = statement.slice(8).trim()
  const value = rest.slice(1)
  return collapseWhitespace(
    (rest.startsWith("{") && value.endsWith("}")
      ? value.slice(0, -1)
      : value
    ).trim(),
  )
}

/** `text` with each run of whitespace written as one space. */
function collapseWhitespace(text: string): string {
  let collapsed = ""
  /** Whether the last character written stands for whitespace. */
  let spaced = false
  for (const character of text) {
    const blank = isWhitespace(character)
    if (!blank) collapsed += character
    else if (!spaced) collapsed += " "
    spaced = blank
  }
  return collapsed
}

/**
 * What formatting must leave as it is in a pie chart or a gitGraph whose hidden
 * yaml block leaves something open (see `findOpenYaml`), or undefined. What
 * follows the end of a section is read with the spellings that the formatter
 * changes already changed, so that they are no difference.
 */
export function readOpenYaml(source: Source): string | undefined {
  if (!diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType))
    return undefined
  const written = findOpenYaml(source, joinedOf(source).markerTaken)
  if (written === undefined) return undefined
  const marked = writtenWithRespellings(source, 0, source.text.length)
  const text =
    source.quoteMarks === undefined
      ? marked
      : removeQuoteMarks(marked, source.quoteMarks)
  let read: typeof written | undefined = written
  if (text !== source.text) {
    const respelled = createSource(text, parse(text))
    read = findOpenYaml(respelled, joinedOf(respelled).markerTaken)
  }
  // The strings that are drawn are compared by their whole content, since
  // 10.9.8 can read a string where the tree has other units, and there a
  // spelling or the whitespace of the layout changes what is drawn. A spelling
  // that changes a string is a difference from the written text; the whitespace
  // is compared with the text that has the spellings changed, which the printed
  // text must give again. A string whose quotes a spelling removes is no string
  // there, so the others are looked for in order.
  let next = 0
  const changesString = read?.quoted.some((content) => {
    const at = written.quoted.indexOf(content, next)
    next = at + 1
    return at === -1
  })
  // The labels that a pie chart draws are the ones at the same places: a
  // spelling that makes a label equal to an earlier one removes its sector.
  const changesLabels =
    read !== undefined &&
    String(read.firstLabels) !== String(written.firstLabels)
  // The titles and the description are drawn as written, also where a spelling
  // would change a number in them.
  const { title, description, heading, strings } = written
  return JSON.stringify([
    title,
    description,
    heading,
    strings,
    read?.ends,
    // Each run of whitespace is drawn as one space, but two labels that differ
    // in such a run are two sectors.
    read?.quoted.map(collapseWhitespace),
    read?.firstLabels,
    changesString === true || changesLabels,
  ])
}

/** Whether each of the `contents` differs from all that stand before it. */
function findFirstOfEach(contents: readonly string[]): boolean[] {
  const seen = new Set<string>()
  return contents.map((content) => {
    const first = !seen.has(content)
    seen.add(content)
    return first
  })
}

/**
 * Whether the string that opens at `opening` is the message of a commit, which
 * 10.9.8 does not draw.
 */
function isMessage(text: string, opening: number): boolean {
  let end = opening
  while (end > 0 && isWhitespace(text.charAt(end - 1))) end--
  // Only as many characters as the words have are read, so that the strings cost
  // their own length: no string follows a longer word that ends so.
  const before = text.slice(Math.max(0, end - 6), end).toLowerCase()
  return before.endsWith("msg:") || before === "commit"
}

/** The ranges of the hidden yaml blocks of a pie or gitGraph, in order. */
function yamlBlocksOf(source: Source): (readonly [number, number])[] {
  const blocks: (readonly [number, number])[] = []
  traverseNodes(source.root.body, {
    enterNode(node) {
      if (
        (node.type === "PieIgnoredText" ||
          node.type === "GitgraphIgnoredText") &&
        node.kind === "yaml-block"
      )
        blocks.push(node.range)
    },
    leaveNode() {
      // The blocks are all that is read.
    },
  })
  return blocks.sort(([a], [b]) => a - b)
}

/**
 * Where the statement starts in which 10.9.8 opens the first string that closes
 * at an escaped quote, or Infinity: that version reads no escape, so it closes
 * the string there and reads what follows in other units. Its string need not
 * start where a string of the tree starts. What comes right after the quote
 * decides whether anything is kept, so more can be kept than needed: also where
 * 10.9.8 accepts what follows and draws it the same after formatting.
 */
function findEscapedQuote(source: Source): number {
  const { body } = source.root
  if (!source.text.includes("\\")) return Infinity
  const isGitgraph = body.type === "GitgraphDiagram"
  const blocks = yamlBlocksOf(source)
  const text = readOutsideYaml(source, blocks, source.text.length)
  const { strings } = findStringsOfOldestVersion(text, isGitgraph, () => text)
  const escaped = strings.find(
    ([first, last]) =>
      indexOfEscapedQuote(text.slice(first, last + 1)) !== -1 &&
      !meetsAtLaterLine(isGitgraph, text.slice(last + 1)),
  )
  if (escaped === undefined) return Infinity
  const [open, close] = escaped
  if (!isReadAfterString(isGitgraph, text.slice(close + 1))) return Infinity
  const items = "body" in body ? (body.body as readonly BodyStatement[]) : []
  // What is read before a statement only grows from one to the next, so the
  // last one that starts at or before the quote is found by halving.
  let low = 0
  let high = items.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    const { range } = items[middle]
    if (readOutsideYaml(source, blocks, range[0]).length <= open)
      low = middle + 1
    else high = middle
  }
  return items[low - 1]?.range[0] ?? body.range[0]
}

/**
 * The text of the diagram before `offset` as 10.9.8 reads it, without the
 * hidden yaml `blocks`: one that the version reads as text is kept by
 * `findOpenYaml`.
 */
function readOutsideYaml(
  source: Source,
  blocks: (readonly [number, number])[],
  offset: number,
): string {
  let text = ""
  let from = source.root.body.range[0]
  for (const [start, end] of blocks) {
    if (start >= offset) break
    text += readByOldestVersion(source, from, start)
    from = end
  }
  return text + readByOldestVersion(source, from, offset)
}

/**
 * The strings of `text` as 10.9.8 reads it, the text of a diagram without the
 * directives and comment lines: the indexes of the opening and the closing `"`,
 * where the closing one is -1 for a string that stays open; and the starts and
 * ends of its `accDescr {` blocks and `options` sections. No `"` opens a
 * string in a comment, which the lexer of a pie chart starts at a `%%` or at
 * the one character before it, in the value of a title or an accessibility
 * statement, or in an `options` section of a gitGraph, whose end is looked for
 * in `rest`, the text to the end of the diagram.
 */
function findStringsOfOldestVersion(
  text: string,
  isGitgraph: boolean,
  rest: () => string,
): Record<"strings" | "sections", (readonly [number, number])[]> {
  const strings: (readonly [number, number])[] = []
  const sections: (readonly [number, number])[] = []
  let index = 0
  while (index < text.length) {
    if (isGitgraph && startsOptions(text, index)) {
      const end = endOfOptions(rest(), index)
      sections.push([index, end])
      index = end
      continue
    }
    const past = endOfQuoteless(text, index, isGitgraph)
    if (past > index) {
      if (startsDescriptionBlock(text, index)) sections.push([index, past])
      index = past
    } else if (text[index] === '"') {
      const close = text.indexOf('"', index + 1)
      strings.push([index, close])
      if (close === -1) break
      index = close + 1
    } else index++
  }
  return { strings, sections }
}

/** Whether the `accDescr {` of a description block starts at `index`. */
function startsDescriptionBlock(text: string, index: number): boolean {
  return (
    text.slice(index, index + 8).toLowerCase() === "accdescr" &&
    text
      .slice(index + 8)
      .trimStart()
      .startsWith("{")
  )
}

/** The index of the first `"` of a string that a backslash escapes, or -1. */
function indexOfEscapedQuote(text: string): number {
  if (!text.startsWith('"')) return -1
  for (let index = 1; index < text.length; index++) {
    if (text[index] !== "\\") continue
    index++
    if (text[index] === '"') return index
  }
  return -1
}

/**
 * Whether the two readings meet again at a later line, where `text` follows the
 * quote that closes a string for 10.9.8. The string of the tree ends at the one
 * `"` of its last line, one that no backslash escapes and no `%%` precedes
 * there, and 10.9.8 opens no string at it: in a gitGraph it can stand in a
 * comment that follows the closing quote, with at most a comment after it; else
 * it stands on a later line, at the end of what 10.9.8 reads outside a string:
 * comments, accessibility statements, and in a pie chart lines that start with
 * `title`, so what follows it there is already as printed. 10.9.8 reads such a
 * line as a title only where no character of a word follows `title`, and
 * rejects the others before and after formatting.
 */
function meetsAtLaterLine(isGitgraph: boolean, text: string): boolean {
  const quote = text.indexOf('"')
  if (quote === -1) return false
  const line = text.slice(0, endOfLine(text, 0))
  const start = line.trimStart()
  const startsComment = isGitgraph && isComment(start, 0, true)
  const inComment = startsComment && quote < line.length
  const lastEnd = endOfLine(text, quote)
  if (!inComment) {
    const lineEnds = isGitgraph
      ? startsComment || start === ""
      : readAfterValue(start)?.trim() === ""
    if (!lineEnds) return false
    let index = line.length
    while (index < lastEnd) {
      if (isWhitespace(text[index])) {
        index++
        continue
      }
      const end = endOfQuoteless(text, index, isGitgraph)
      if (end === index) return false
      index = end
    }
    if (index !== lastEnd) return false
  }
  const before = text.slice(text.lastIndexOf("\n", quote) + 1, quote)
  if (before.includes("%%")) return false
  // A `"` that a backslash escapes closes no string of the tree.
  let backslashes = 0
  while (before.at(-1 - backslashes) === "\\") backslashes++
  if (backslashes % 2 === 1) return false
  const rest = text.slice(quote + 1, lastEnd)
  if (rest.includes('"')) return false
  if (inComment) {
    const comment = rest.trim()
    return comment === "" || isComment(comment, 0, false)
  }
  if (isGitgraph) return rest === ""
  // The value as the formatter prints it, which it then leaves as it is.
  const value = rest.slice(2)
  return (
    rest.startsWith(": ") &&
    skipDigits(rest, 2) > 2 &&
    readAfterValue(rest) === "" &&
    (shortestNumber(value) ?? value) === value
  )
}

/**
 * Whether what comes right after a string can be read by 10.9.8: in a pie chart
 * the value, with nothing after it on its line but a comment; in a gitGraph the
 * end of the line or of the text, a comment, or the name of an option, in
 * either case of letters.
 */
function isReadAfterString(isGitgraph: boolean, text: string): boolean {
  const next = text.trimStart()
  if (!isGitgraph) return !text.startsWith("\n") && isValueToLineEnd(next)
  const name = next.toLowerCase()
  return (
    next === "" ||
    text.slice(0, text.length - next.length).includes("\n") ||
    ["#", "%", "id:", "msg:", "tag:", "type:", "parent:", "order:"].some(
      (start) => name.startsWith(start),
    )
  )
}

/**
 * Whether the text is the `:` and the number of a pie value as 10.9.8 reads
 * them with nothing after them on the line but a comment.
 */
function isValueToLineEnd(text: string): boolean {
  const after = readAfterValue(text)
  if (after === undefined) return false
  const next = after.trimStart()
  // A comment can start at the number's next character or past whitespace.
  return next === "" || isComment(after, 0, false) || isComment(next, 0, false)
}

/**
 * The rest of the line after the `:` and the number at the start of `text`,
 * digits with an optional fraction, or undefined where none stands there.
 */
function readAfterValue(text: string): string | undefined {
  if (!text.startsWith(":")) return undefined
  const number = text.slice(1).trimStart()
  let end = skipDigits(number, 0)
  if (end === 0) return undefined
  if (number[end] === "." && skipDigits(number, end + 1) > end + 1)
    end = skipDigits(number, end + 1)
  return number.slice(end).split("\n", 1)[0]
}

/**
 * The end of the `:` and the number that 10.9.8 reads from `index` of a pie
 * chart, with the whitespace and the line breaks between them, or `index`.
 */
function endOfPieValue(text: string, index: number): number {
  if (text[index] !== ":") return index
  let start = index + 1
  while (start < text.length && isWhitespace(text.charAt(start))) start++
  let end = skipDigits(text, start)
  if (end === start) return index
  if (text[end] === "." && skipDigits(text, end + 1) > end + 1)
    end = skipDigits(text, end + 1)
  return end
}

/** The index of the first character from `index` that is no ASCII digit. */
function skipDigits(text: string, index: number): number {
  let end = index
  while (end < text.length && text[end] >= "0" && text[end] <= "9") end++
  return end
}

/**
 * Whether 10.9.8 reads a comment from `index` outside a string: in a pie chart
 * it starts at a `%%` or at the one character before it.
 */
function isComment(text: string, index: number, isGitgraph: boolean): boolean {
  return isGitgraph
    ? text[index] === "#" || text[index] === "%"
    : text.startsWith("%%", index) ||
        (text[index] !== "}" && text.startsWith("%%", index + 1))
}

/**
 * The end of the comment, or of the title or accessibility statement with its
 * value, that 10.9.8 reads from `index` outside a string, or `index` where none
 * starts there. A title is read only in a pie chart.
 */
function endOfQuoteless(
  text: string,
  index: number,
  isGitgraph: boolean,
): number {
  if (isComment(text, index, isGitgraph)) return endOfLine(text, index)
  const word = text.slice(index, index + 8).toLowerCase()
  if (!isGitgraph && word.startsWith("title")) return endOfLine(text, index)
  if (word !== "acctitle" && word !== "accdescr") return index
  const rest = text.slice(index + word.length).trimStart()
  const value = text.length - rest.length
  if (word === "accdescr" && rest.startsWith("{")) {
    const close = text.indexOf("}", value)
    return close === -1 ? text.length : close + 1
  }
  if (!rest.startsWith(":")) return index
  return endOfLine(text, text.length - rest.slice(1).trimStart().length)
}

/** Whether 10.9.8 reads an `options` section of a gitGraph from `index`. */
function startsOptions(text: string, index: number): boolean {
  const before = text.charAt(index - 1)
  const word = text.slice(index, index + 9).toLowerCase()
  return (
    // Inside a name, as of `foo-options`, the word starts no section.
    !isNameCharacter(before) &&
    before !== "-" &&
    before !== "." &&
    before !== "/" &&
    (word.startsWith("options\n") || word.startsWith("options\r\n"))
  )
}

/** Whether the character is an ASCII letter, digit, or `_`. */
function isNameCharacter(character: string): boolean {
  const lower = character.toLowerCase()
  return (
    (lower >= "a" && lower <= "z") ||
    (lower >= "0" && lower <= "9") ||
    lower === "_"
  )
}

/**
 * The end of the `end` that closes the `options` section at `index`, as
 * 10.9.8 reads it, or the length of the text: the one right after the line of
 * `options`, or else the last `end` after whitespace.
 */
function endOfOptions(text: string, index: number): number {
  const body = text.indexOf("\n", index) + 1
  const rest = text.slice(body)
  let spaces = 0
  while (isSpaceOfOptions(rest.charAt(spaces))) spaces++
  const next = rest.slice(spaces)
  if (
    spaces > 0 &&
    next.slice(0, 3).toLowerCase() === "end" &&
    !isNameCharacter(next.charAt(3))
  )
    return text.length - next.length + 3
  const lower = text.toLowerCase()
  for (let at = lower.length - 3; at > body; at--)
    if (lower.startsWith("end", at) && isSpaceOfOptions(lower.charAt(at - 1)))
      return at + 3
  return text.length
}

/** The whitespace that 10.9.8 takes before an `end`: `[ \r\n\t]`. */
function isSpaceOfOptions(character: string): boolean {
  return character !== "" && " \r\n\t".includes(character)
}

/** The index of the line feed that ends the line of `index`, or the length. */
function endOfLine(text: string, index: number): number {
  const feed = text.indexOf("\n", index)
  return feed === -1 ? text.length : feed
}

/** The end of a statement with the forms after it. */
function itemEndOf(item: BodyStatement): number {
  return item.textAfter?.at(-1)?.range[1] ?? item.range[1]
}

/** The statements of `joinedBySource`, found once for each source. */
function joinedOf(source: Source) {
  let joined = joinedBySource.get(source)
  if (joined === undefined) {
    const kept = new Set<BodyItem>()
    const values = new Set<BodyItem>()
    const paired = new Set<BodyItem>()
    const { body } = source.root
    const items = "body" in body ? (body.body as readonly BodyStatement[]) : []
    let afterEmptyAcc = false
    /** The end of the last such line, with the forms after it. */
    let lineEnd = 0
    let tailStart: number | undefined,
      /** The end of the `:` of an empty accessibility line that 10.9.8 reads. */
      valueFrom: number | undefined
    /** The first hidden yaml block whose `---` 10.9.8 takes into a statement. */
    let markerTaken =
      body.type === "GitgraphDiagram"
        ? findTakenMarker(source, body.textBeforeColon, undefined)
        : Infinity
    for (const item of items) {
      // Only a statement that starts on the first line that 10.9.8 reads after
      // an empty one is its value: a line with no statement can be the value
      // too (docs/compatibility.md, Accessibility lines that the oldest
      // version reads to the end).
      const isValue =
        valueFrom !== undefined &&
        !readByOldestVersion(source, valueFrom, item.range[0])
          .trimStart()
          .includes("\n")
      if (item.type.endsWith("IgnoredText")) {
        markerTaken = Math.min(
          markerTaken,
          findTakenMarker(source, [item], valueFrom),
        )
        continue
      }
      const itemEnd = itemEndOf(item)
      markerTaken = Math.min(markerTaken, findTitleMarker(source, item))
      // A form after the statement can stand on the line of an earlier `:`.
      markerTaken = Math.min(
        markerTaken,
        findTakenMarker(source, item.textAfter, valueFrom),
      )
      if (afterEmptyAcc || isValue) kept.add(item)
      if (afterEmptyAcc) paired.add(item)
      if (isValue) values.add(item)
      if (isValue && readByOldestVersion(source, ...item.range).includes("\n"))
        tailStart ??= lineEnd
      // A line taken as a value starts no statement in that reading.
      const empty = isEmptyAccLine(item)
      afterEmptyAcc = !afterEmptyAcc && empty
      // A value that stands on the line of the `:` ends before any later
      // line, so `isValue` needs no test of its own for it.
      valueFrom =
        !isValue && empty && !isUnreadStatement(source, item)
          ? findColonEnd(source, item)
          : undefined
      if (valueFrom !== undefined) lineEnd = itemEnd
      // Or on the line of the `:` of the statement itself.
      markerTaken = Math.min(
        markerTaken,
        findTakenMarker(source, item.textAfter, valueFrom),
      )
    }
    const from = minOf([
      tailStart ?? Infinity,
      findLeftDirectiveLine(source),
      source.keepsOpenYaml
        ? (findOpenYaml(source, markerTaken)?.start ?? Infinity)
        : Infinity,
      findEscapedQuote(source),
    ])
    if (from !== Infinity) {
      const before = items.findLast((item) => itemEndOf(item) <= from)
      if (before === undefined) tailStart = body.range[0]
      else {
        // The whitespace at the end of the statement is part of what is kept.
        tailStart = itemEndOf(before)
        while (isWhitespace(source.text.charAt(tailStart - 1))) tailStart--
      }
    }
    joined = { kept, values, paired, tailStart, markerTaken }
    joinedBySource.set(source, joined)
  }
  return joined
}

/** Whether the statement is an `accTitle:` or `accDescr:` line with no value. */
function isEmptyAccLine(item: BodyItem): boolean {
  return (
    (item.type.endsWith("AccTitleStatement") ||
      item.type.endsWith("AccDescrStatement")) &&
    hasNoValue(item)
  )
}

/**
 * Whether an empty accessibility line of pie or gitGraph takes no later value:
 * 10.9.8 reads no statement there, or reads a value on the line of the `:`
 * (docs/compatibility.md, Accessibility lines that the oldest version reads
 * to the end).
 */
export function takesNoLaterAccValue(
  source: Source,
  statement: BodyItem,
): boolean {
  if (!diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)) {
    return false
  }
  if (isUnreadStatement(source, statement)) return true
  const colonEnd = findColonEnd(source, statement)
  return readRestOfLine(source, colonEnd, statement.range[1]).trim() !== ""
}

/**
 * Whether 10.9.8 reads no accessibility statement where this one stands: the
 * removal of directives and comment lines takes its keyword, or a `%%` stays
 * before it on its line, as of a `%%{` block that is no directive, so that the
 * line is a comment from there.
 */
function isUnreadStatement(source: Source, statement: BodyItem): boolean {
  const [start] = statement.range
  const colonEnd = findColonEnd(source, statement)
  return (
    !readByOldestVersion(source, start, colonEnd).startsWith("acc") ||
    readLineUpTo(source, start).includes("%%")
  )
}

/**
 * The line of `offset` up to it, as 10.9.8 reads it. The second removal can
 * join lines, so where the text is read once more, the line is found in all
 * that stands before `offset`.
 */
function readLineUpTo(source: Source, offset: number): string {
  const joinsLines = readOnceMore(source).source !== undefined
  const from = joinsLines ? 0 : lineStartOf(source, offset)
  const read = readByOldestVersion(source, from, offset)
  return read.slice(read.lastIndexOf("\n") + 1)
}

/**
 * The text from `offset` to the end of its line, as 10.9.8 reads it, where the
 * statement that holds `offset` ends at `end` (see `readLineUpTo`).
 */
function readRestOfLine(source: Source, offset: number, end: number): string {
  const joinsLines = readOnceMore(source).source !== undefined
  const to = joinsLines ? source.text.length : lineEndOf(source, end)
  return readByOldestVersion(source, offset, to).split("\n", 1)[0]
}

/** Where the `:` of an accessibility line ends. */
function findColonEnd(source: Source, statement: BodyItem): number {
  const [start, end] = statement.range
  const colon = findTokensBetween(source, start, end).find(
    (token) => token.value === ":",
  )
  return colon?.range[1] ?? end
}

/**
 * The text from `from` to `to` as 10.9.8 reads it. It removes the directives
 * and the comment lines twice, so where a `%%{` is left after one removal, as
 * `%%{y}%%` of `%%{%%{x}%%y}%%`, the text that is left is read once more: the
 * second removal can take a `%%`, a line break, or the `style:#` that makes a
 * `;` of a line ignored. Where the second reading fails, the statements that
 * can be a value are kept instead of identified from the text that one removal
 * leaves.
 */
function readByOldestVersion(source: Source, from: number, to: number): string {
  const { source: again } = readOnceMore(source)
  if (again === undefined) return textRead(source, from, to)
  return textRead(
    again,
    readOffsetBeforeLineRule(source, from),
    readOffsetBeforeLineRule(source, to),
  )
}

/**
 * The first offset up to which the text that 10.9.8 reads from `from` answers
 * `isRead`, or one past the end of the text. A longer stretch reads what a
 * shorter one reads and more, so the stretch is doubled until it answers and
 * the offset is found by halving: no reading is much longer than the one that
 * is looked for, however many statements ask.
 */
function findReadingOffset(
  source: Source,
  from: number,
  isRead: (read: string) => boolean,
): number {
  /** Whether the text read up to `to` answers. */
  function reads(to: number): boolean {
    return isRead(readByOldestVersion(source, from, to))
  }

  const end = source.text.length + 1
  let low = from
  let length = 1
  while (from + length < end && !reads(from + length)) {
    low = from + length + 1
    length *= 2
  }
  let high = Math.min(from + length, end)
  while (low < high) {
    const middle = (low + high) >>> 1
    if (reads(middle)) high = middle
    else low = middle + 1
  }
  return low
}

// The two offsets below are asked from every line of `%%` after a statement,
// and reading up to each line takes time in the square of their number. So
// each is found once for the statement.

/** Where 10.9.8 has read text from `from` on. */
const findTextReadOffset = readOnceEach((source: Source, from: number) =>
  findReadingOffset(source, from, (read) => read.trim() !== ""),
)

/** Where 10.9.8 has read a line with text from `from` on. */
const findValueLineOffset = readOnceEach((source: Source, from: number) =>
  findReadingOffset(source, from, (read) => read.trimStart().includes("\n")),
)

/**
 * Whether the second removal of 10.9.8 leaves only whitespace from `from` to
 * `to` (see `readByOldestVersion`), so that a value taken at `from` can stand
 * at `to`.
 */
export function leavesOnlyWhitespace(
  source: Source,
  from: number,
  to: number,
): boolean {
  return (
    readOnceMore(source).source !== undefined &&
    to < findTextReadOffset(source, from)
  )
}

/** The second reading of a document, or why it has none. */
interface SecondReading {
  readonly source: Source | undefined
}

const readOnceMoreBySource = new WeakMap<Source, SecondReading>()

/**
 * The text that one removal leaves of the document, read as a document, found
 * once for each source; no `source` where it holds no `%%{` or does not parse.
 */
function readOnceMore(source: Source): SecondReading {
  const cached = readOnceMoreBySource.get(source)
  if (cached !== undefined) return cached
  const once = textReadBeforeLineRule(source, 0, source.text.length)
  let again: Source | undefined
  if (once.includes("%%{")) {
    try {
      again = createSource(once, parse(once))
    } catch {
      // What is left does not parse: there is no second reading. It starts
      // with a directive, so it lies in the text that is kept to its end.
    }
  }
  const read = { source: again }
  readOnceMoreBySource.set(source, read)
  return read
}

/**
 * The layout of a statement that 10.9.8 reads as a value, made from `layout`,
 * its layout as any other statement. That version takes one line, so the
 * statement stays as written up to the end of its first line, and the gaps
 * after it, as after a label that runs over several lines, are printed as in
 * any statement (docs/compatibility.md, Accessibility lines that the oldest
 * version reads to the end).
 */
export function keepValueLine(
  source: Source,
  statement: BodyItem,
  layout: AtomLayout,
): AtomLayout {
  const [start, end] = statement.range
  const next = layout.atoms.findIndex((atom) =>
    readByOldestVersion(source, start, atom.start).includes("\n"),
  )
  if (next < 0) {
    const comment = findSpacedValueComment(source, statement)
    return keptAsWritten(start, comment ?? end)
  }
  const kept = { start, end: layout.atoms[next - 1].end }
  return { ...layout, atoms: [kept, ...layout.atoms.slice(next)] }
}

/** Whether an `accTitle:` or `accDescr:` statement has no value, or whitespace only. */
export function hasNoValue(item: BodyItem): boolean {
  const { value } = item
  if (value === null || value === undefined) return true
  return (
    typeof value === "object" &&
    "value" in value &&
    typeof value.value === "string" &&
    value.value.trim() === ""
  )
}

/**
 * Whether 10.9.8 reads a line with text between the empty `accTitle:` or
 * `accDescr:` statement and `offset`, which is then its value, so that the line
 * of `offset` is not (docs/compatibility.md, A line of `%%` alone).
 */
export function readsAccValueBefore(
  source: Source,
  statement: BodyItem,
  offset: number,
): boolean {
  return offset >= findValueLineOffset(source, findColonEnd(source, statement))
}

const readsBarePercentsFrom = readOnceEach((source: Source, from: number) => {
  const end = findValueLineOffset(source, from)
  return readByOldestVersion(source, from, end).trim() === "%%"
})

/**
 * Whether the value that 10.9.8 reads for the empty `accTitle:` or `accDescr:`
 * statement of a pie chart or a gitGraph is a line of `%%` alone. That version
 * reads it where the comment lines are removed, so a `%%` above it that loses
 * the spaces after it gives the same value (docs/compatibility.md, A line of
 * `%%` alone).
 */
export function readsBarePercentsAsAccValue(
  source: Source,
  statement: BodyItem,
): boolean {
  return (
    diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType) &&
    readsBarePercentsFrom(source, findColonEnd(source, statement))
  )
}

/**
 * Where a `%%` ends that the oldest version that counts reads as part of the
 * value of a title, an `accTitle:`, or an `accDescr:` line, or undefined. A
 * value that ends at a U+2028 or U+2029 is followed by a comment region, which
 * mermaid.js removes with the line feed that ends it; the line after the
 * region then goes on the line of the value. A line of `%%` and nothing else
 * is no comment line, so it stays, and the oldest version reads it as the
 * text of the value (a title), or as the text of the value that the drawing
 * shows (an accessibility line), while the pinned grammar reads it as a
 * comment. The statement and the text up to that `%%` stay as written:
 * printing the comment region and the `%%` on lines of their own gives the
 * value and a `%%` line there (docs/pie.md, Title and Accessibility lines).
 */
export function findPercentLineReadByOlderVersions(
  source: Source,
  statement: BodyItem,
): number | undefined {
  // The oldest version that counts reads the title of a pie chart with that
  // lexer; it rejects the title of a gitGraph, which has no such reading.
  const isTitle =
    statement.type.endsWith("TitleStatement") &&
    !statement.type.endsWith("AccTitleStatement")
  const readsValue =
    statement.type.endsWith("AccTitleStatement") ||
    statement.type.endsWith("AccDescrStatement") ||
    (isTitle && source.root.diagramType === "pie")
  if (
    !diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType) ||
    !readsValue
  )
    return undefined
  const { value } = statement
  if (typeof value !== "object" || value === null || !("range" in value))
    return undefined
  const valueEnd = (value.range as readonly [number, number])[1]
  if (!isLineSeparator(source.text[valueEnd - 1])) return undefined
  const position = skipRemoved(source, valueEnd)
  if (
    position === valueEnd ||
    !source.text.startsWith("%%", position) ||
    source.text.startsWith("%%{", position)
  )
    return undefined
  const after = source.text[position + 2]
  return after === undefined || after === "\n" || after === "\r"
    ? position + 2
    : undefined
}
