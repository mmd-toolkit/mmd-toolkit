import type { Range } from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import type { TextEdit } from "./layout.ts"
import { characterOfEntity } from "./css-reading.ts"
import type { Source } from "./source.ts"
import {
  findTriviaAt,
  holdsRemoved,
  isCssWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isWordCharacter,
  previousRead,
  skipRemoved,
  skipBlanks,
  textRead,
} from "./source.ts"

/**
 * The edits that print each run of spaces and tabs inside the text of a style,
 * at `[start, end)`, as one space. CSS reads a run as one whitespace, so the
 * figure is the same, except where the run is a character of the value: inside
 * a string (`"…"` or `'…'`), inside a comment, inside the parentheses of
 * `url(`, and the escape after a backslash (see `endOfEscape`). A string, a
 * comment, or `url(` that is not closed runs to the end of the text.
 * Where `joinsFormFeeds` is set, a run immediately before a same-line `%%`
 * comment also includes form feeds, which CSS reads as whitespace
 * (docs/compatibility.md, Whitespace at the end of a style). The runs at the
 * ends of the text are the business of the caller, except a run at `start`
 * where `startsAfterWord` is set: `start` is then the end of a string, a
 * comment, or `url(` that the style before it opened, and the run there stands
 * between that word and the next.
 *
 * The spaces and tabs just inside a parenthesis are dropped, also at the ends of
 * the parentheses of `url(`, where CSS does not read them. Beside a directive,
 * and everywhere where `keepsPadding` is set, they are read as any other run.
 */
export function styleRunEdits(
  source: Source,
  start: number,
  end: number,
  joinsFormFeeds = false,
  startsAfterWord = false,
  keepsPadding = false,
): TextEdit[] {
  const { text } = source
  const edits: TextEdit[] = []
  let position = start
  // The offset of the last `(` that opens a parenthesis of the style.
  let parenthesis = -1
  while (position < end) {
    const read = skipRemoved(source, position)
    if (read !== position) {
      position = read
      continue
    }
    const regionEnd = endOfStyleRegion(source, position, end)
    const character = text[position]
    if (regionEnd !== undefined) {
      if (!keepsPadding)
        appendItems(edits, urlPaddingEdits(source, position, regionEnd))
      position = regionEnd
    } else if (isCssWhitespace(character)) {
      // A run of form feeds, spaces, and tabs before a comment is one run;
      // elsewhere a form feed is no part of a run, and stays.
      let cssEnd = position
      while (cssEnd < end && isCssWhitespace(text[cssEnd])) cssEnd++
      const beforeComment =
        joinsFormFeeds &&
        text.startsWith("%%", cssEnd) &&
        findTriviaAt(source, cssEnd)?.type !== "Directive"
      const runEnd = beforeComment ? cssEnd : skipBlanks(source, position, end)
      if (runEnd === position) {
        position++
        continue
      }
      const isPadding =
        !keepsPadding &&
        !beforeComment &&
        findTriviaAt(source, position - 1) === undefined &&
        findTriviaAt(source, runEnd) === undefined &&
        (parenthesis === position - 1 || text[runEnd] === ")")
      if (
        (position > start || startsAfterWord) &&
        runEnd < end &&
        (isPadding || !(runEnd - position === 1 && character === " "))
      )
        edits.push({
          range: [position, runEnd],
          replacement: isPadding ? "" : " ",
        })
      position = runEnd
    } else {
      if (character === "(") parenthesis = position
      position++
    }
  }
  return edits
}

/**
 * The edits that drop the spaces and tabs at the two ends of the parentheses of
 * the `url(` at `[start, end)`, where one starts there. CSS does not read them,
 * so the `url(` names the same resource. A space or tab after a backslash is a
 * character of the address and stays.
 */
function urlPaddingEdits(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  const open = endOfStyleMark(source, start, end, "url(")
  if (open === undefined) return []
  const edits: TextEdit[] = []
  const first = skipBlanks(source, open, end)
  if (first > open && first < end && findTriviaAt(source, first) === undefined)
    edits.push({ range: [open, first], replacement: "" })
  const closing =
    source.text[end - 1] === ")"
      ? paddingBeforeParenthesisEdit(source, first, end - 1)
      : undefined
  if (closing !== undefined) edits.push(closing)
  return edits
}

/**
 * The edit that drops the spaces and tabs before the `)` at `close`, down to
 * `from` at most, or undefined where there are none that CSS does not read:
 * after a backslash they stay, and beside a directive.
 */
export function paddingBeforeParenthesisEdit(
  source: Source,
  from: number,
  close: number,
): TextEdit | undefined {
  let last = close
  while (last > from && isSpaceOrTab(source.text[last - 1])) last--
  if (
    last === close ||
    source.text[last - 1] === "\\" ||
    findTriviaAt(source, last - 1) !== undefined
  )
    return undefined
  return { range: [last, close], replacement: "" }
}

/**
 * The offset after the escape that starts with the backslash at `backslashAt`.
 * CSS reads one to six hexadecimal digits after a backslash, and one space or
 * tab after them, as the escape; any other character after a backslash, a
 * space or a tab included, is the escaped character. The whitespace after the
 * escape is a run like any other (`Arial\20  Black` is `Arial`, the escape
 * `\20 `, one space, and `Black`).
 */
function endOfEscape(source: Source, backslashAt: number, end: number): number {
  let position = skipRemoved(source, backslashAt + 1)
  let digits = 0
  while (digits < 6 && position < end && isHexDigit(source.text[position])) {
    digits++
    position = skipRemoved(source, position + 1)
  }
  if (digits === 0) return Math.min(position + 1, end)
  return position < end && isSpaceOrTab(source.text[position])
    ? position + 1
    : Math.min(position, end)
}

/**
 * The offset after a CSS mark, ignoring directives between its characters,
 * or undefined where that mark does not start here (common.md, Reading a source).
 */
function endOfStyleMark(
  source: Source,
  start: number,
  end: number,
  mark: string,
): number | undefined {
  let position = start
  for (const character of mark) {
    position = skipRemoved(source, position)
    if (position >= end) return undefined
    const [read, next] = readCssCharacter(source, position, end)
    if (read.toLowerCase() !== character) return undefined
    position = next
  }
  return position
}

/**
 * The offset after a directive or a CSS region whose contents stay as written.
 * Both scans use the same boundaries, read without directives: their arguments
 * can contain CSS punctuation of their own (docs/compatibility.md, Colors that
 * are drawn the same).
 */
export function endOfStyleRegion(
  source: Source,
  position: number,
  end: number,
): number | undefined {
  const trivia = findTriviaAt(source, position)
  if (trivia?.type === "Directive") return Math.min(trivia.range[1], end)
  const [character, next] = readCssCharacter(source, position, end)
  // The escape starts after the backslash, also one that an entity writes.
  if (character === "\\") return endOfEscape(source, next - 1, end)
  if (character === '"' || character === "'")
    return endOfQuoted(source, position, end)
  const commentEnd = endOfComment(source, position, end)
  if (commentEnd !== undefined) return commentEnd
  const urlStart = endOfStyleMark(source, position, end, "url(")
  return urlStart === undefined ? undefined : endOfUrl(source, urlStart, end)
}

/**
 * Whether a string, a comment, or `url(` of the styles that start at `from`
 * goes on at `offset`. One that is not closed before `end` goes on up to it.
 */
export function isInStyleRegion(
  source: Source,
  from: number,
  offset: number,
  end: number,
): boolean {
  let position = from
  while (position < offset) {
    const read = skipRemoved(source, position)
    if (read !== position) {
      position = read
      continue
    }
    const regionEnd = endOfStyleRegion(source, position, end)
    if (regionEnd !== undefined && regionEnd > offset) return true
    position = regionEnd ?? position + 1
  }
  return false
}

/**
 * The offset after the comment (`/*` up to `*\/`, read without directives) that
 * starts at `position`, the end of the text where it is not closed, or
 * undefined where no comment starts here.
 */
function endOfComment(
  source: Source,
  position: number,
  end: number,
): number | undefined {
  const commentStart = endOfStyleMark(source, position, end, "/*")
  if (commentStart === undefined) return undefined
  for (let index = commentStart; index < end; index++) {
    index = skipRemoved(source, index)
    const close = endOfStyleMark(source, index, end, "*/")
    if (close !== undefined) return close
  }
  return end
}

/**
 * The offset of the first `:` of the style at `[start, end)` that is read, and
 * is no part of an escape, a comment, a string, or the parentheses of `url(`,
 * or -1 where there is none. CSS reads the character after a backslash as part
 * of a name or a value, so the `:` of `--c\:d` is part of a name and the `:`
 * after `\\` is not, and a `:` in a comment, in a string (`'c : d'`), or in
 * `url(http://x)` is no colon between a property and its value. A comment, a
 * string, or `url(` that is not closed runs to the end of the text.
 */
export function findStyleColon(
  source: Source,
  start: number,
  end: number,
): number {
  let position = start
  while (position < end) {
    const read = skipRemoved(source, position)
    if (read !== position) position = read
    else if (source.text[position] === ":") return position
    else position = endOfStyleRegion(source, position, end) ?? position + 1
  }
  return -1
}

/**
 * Whether each U+2028 and U+2029 of the style at `[start, end)` stands in the
 * whitespace beside its `:`. mermaid.js takes the whitespace beside the `:` of
 * a style of a state diagram away, so those characters draw as spaces do
 * (docs/state.md, Line separators).
 */
export function holdsSeparatorsBesideColonOnly(
  source: Source,
  [start, end]: readonly [number, number],
): boolean {
  const { text } = source
  const colon = findStyleColon(source, start, end)
  // The gap that stands beside the `:`, found once for all the separators.
  let from = colon
  let to = colon + 1
  if (colon !== -1) {
    while (isSpaceTabOrSeparator(text.charAt(from - 1))) from--
    while (isSpaceTabOrSeparator(text.charAt(to))) to++
  }
  for (let offset = start; offset < end; offset++) {
    if (!isLineSeparator(text[offset])) continue
    if (colon === -1 || offset < from || offset >= to) return false
  }
  return true
}

/**
 * Whether each U+2028 and U+2029 of the style at `[start, end)` stands among
 * the spaces and tabs at one of its ends. mermaid.js takes the whitespace at
 * the ends of each style of a `classDef` of a block diagram away, so those
 * characters draw as spaces do (docs/block.md, Styles).
 */
export function holdsSeparatorsAtEndsOnly(
  source: Source,
  [start, end]: readonly [number, number],
): boolean {
  const [from, to] = trimStyle(source, [start, end], {
    isBlank: isSpaceTabOrSeparator,
  })
  return ![...source.text.slice(from, to)].some(isLineSeparator)
}

/**
 * The range of a style without the characters at its ends that `isBlank`
 * names, spaces and tabs if not given, except a space after a backslash where
 * `keepsEscapedSpace` is set.
 */
export function trimStyle(
  source: Source,
  range: readonly [number, number],
  {
    keepsEscapedSpace = false,
    isBlank = isSpaceOrTab,
  }: {
    readonly keepsEscapedSpace?: boolean
    readonly isBlank?: (character: string) => boolean
  } = {},
): [number, number] {
  let [start, end] = range
  while (start < end && isBlank(source.text[start])) start++
  while (end > start && isBlank(source.text[end - 1])) {
    if (
      keepsEscapedSpace &&
      source.text[previousRead(source, end - 1)] === "\\"
    )
      break
    end--
  }
  return [start, end]
}

/**
 * Whether a U+2028 or U+2029 stands among the spaces and tabs beside the `,` at
 * `comma`.
 */
export function holdsSeparatorBesideComma(
  source: Source,
  comma: number,
): boolean {
  const { text } = source
  let from = comma
  let to = comma + 1
  while (isSpaceTabOrSeparator(text.charAt(from - 1))) from--
  while (isSpaceTabOrSeparator(text.charAt(to))) to++
  return [...text.slice(from, to)].some(isLineSeparator)
}

/** Whether a character is a space, a tab, U+2028, or U+2029. */
export function isSpaceTabOrSeparator(character: string): boolean {
  return isSpaceOrTab(character) || isLineSeparator(character)
}

/**
 * What the first `:` of a style is in the style sheet of the figure. mermaid.js
 * puts the styles of a statement in the style sheet one after the other, so
 * that CSS reads them as one text, not style by style.
 */
export type StyleColonRole =
  /**
   * The `:` stands in the text before a `{` that opens a block, outside every
   * pair of parentheses and brackets, and not in a name that starts with `--`:
   * the style is a rule, and the text before the `{` is its selector.
   */
  | "selector"
  /** The `:` stands inside parentheses or brackets that the text opens. */
  | "inside"
  /** Any other `:`: the colon between a name and a value. */
  | "declaration"

/** How the style sheet reads one style of a list (see `readStyles`). */
export interface StyleReading {
  /** The offset where the style starts: after the `,` before it. */
  readonly start: number
  /** The offset of the first `:` that is read, or -1 (see `readStyles`). */
  readonly colon: number
  /** What the first `:` is. */
  readonly role: StyleColonRole
  /**
   * The offset where the string, comment, or `url(` that the style before it
   * opens ends, if the style starts inside one; `start` otherwise.
   */
  readonly continuedUntil: number
  /**
   * Whether the style starts inside a string that the style before it opens: a
   * `"…"` or `'…'`, or the one that `url(` holds, as in `url("a,b")`. The
   * whitespace around the `,` between the two styles is then a character of
   * the string. A comment, or a `url(` without a string, is no string (see
   * `startsInKeptRegion`): `url(a,b)` and `url(a, b)` draw differently, so the
   * whitespace around the `,` that it holds stays as written (docs/class.md,
   * Whitespace between tokens).
   */
  readonly startsInString: boolean
  /**
   * Whether the style starts inside a comment, a `url(`, or parentheses that
   * an attribute selector can read. The whitespace around the `,` stays as
   * written (docs/compatibility.md, Colors that are drawn the same).
   */
  readonly startsInKeptRegion: boolean
  /** The parentheses whose whitespace stays as written in this style. */
  readonly keptParentheses: readonly Range[]
}

/**
 * Whether the character at `offset` ends a style: a `,`, unless a backslash
 * before it escapes it where `escapesComma` is set. A `,` of a directive ends
 * none, since mermaid.js removes the directive before it reads the styles.
 */
export function endsStyle(
  source: Source,
  offset: number,
  escapesComma: boolean,
): boolean {
  return (
    source.text[offset] === "," &&
    !holdsRemoved(source, offset, offset + 1) &&
    !(escapesComma && source.text[previousRead(source, offset)] === "\\")
  )
}

/**
 * Reads the styles at `[from, to)`, which mermaid.js splits at every `,`, as
 * the style sheet reads the text that it joins them into: a `,` inside a
 * string, a comment, `url(`, parentheses, or brackets does not end the text
 * that CSS reads, so the style after it goes on with the selector or the value
 * that the style before it opened (`div:not([x="a,b"]) {…}` and
 * `:is(div,span) {…}` are rules whose selectors hold a `,`). A `,` after a
 * backslash ends a style, or is part of it where `escapesComma` is set.
 *
 * The first `:` of a style is the first one that no escape, string, comment, or
 * `url(` holds. It is a selector's where no `{` stands before it that is not
 * closed yet, no parenthesis or bracket is open, the text before it is no name
 * that starts with `--`, and a `{` follows it in the text up to the next `,`
 * that ends the text (docs/compatibility.md, Styles that are drawn the same).
 */
export function readStyles(
  source: Source,
  from: number,
  to: number,
  escapesComma = false,
  keepsParentheses?: (open: number) => boolean,
): readonly StyleReading[] {
  const { text } = source
  const readings: StyleReadingInProgress[] = []
  let current = beginReading(from, from)
  // The styles whose first `:` is in a selector if a `{` follows it: a selector
  // can hold the first `:` of several styles (`:is(div,span):hover {…}`).
  let waiting: StyleReadingInProgress[] = []
  // Where the text that CSS reads as one starts.
  let textStart = from
  let braces = 0
  let nesting = 0
  // Kept parentheses can span several styles: the decision at their `(` holds
  // up to the `)` that closes them.
  let kept: { depth: number; range: Range } | undefined

  /**
   * Ends the style at the `,` at `comma`; the next one starts after it, and
   * goes on with a string, a comment, or `url(` up to `continuedUntil`, with
   * `startsInString` set where that `,` is a character of a string.
   */
  function endStyle(
    comma: number,
    continuedUntil: number,
    startsInString = false,
    startsInKeptRegion = false,
  ): void {
    readings.push(current)
    current = beginReading(
      comma + 1,
      continuedUntil,
      startsInString,
      startsInKeptRegion || kept !== undefined,
    )
    if (kept !== undefined) current.keptParentheses.push(kept.range)
    if (continuedUntil === comma + 1 && nesting === 0) {
      waiting = []
      textStart = comma + 1
    }
  }

  let position = from
  while (position < to) {
    const read = skipRemoved(source, position)
    if (read !== position) {
      position = read
      continue
    }
    const character = text[position]
    const regionEnd = endOfStyleRegion(source, position, to)
    if (regionEnd !== undefined) {
      const string = findStringIn(source, position, regionEnd)
      const keptRegion = isCommentOrUrl(source, position, regionEnd)
      // The whitespace at the ends of the parentheses of `url(` is dropped
      // too, so it is asked about as that of another parenthesis is.
      const urlStart = endOfStyleMark(source, position, regionEnd, "url(")
      const keptUrl =
        urlStart !== undefined &&
        kept === undefined &&
        keepsParentheses?.(urlStart - 1) === true
      if (keptUrl) {
        kept = { depth: 0, range: [urlStart - 1, regionEnd] }
        current.keptParentheses.push(kept.range)
      }
      for (let index = position; index < regionEnd; index++)
        if (endsStyle(source, index, escapesComma))
          endStyle(
            index,
            regionEnd,
            string !== undefined && string[0] < index && index < string[1],
            keptRegion,
          )
      if (keptUrl) kept = undefined
      position = regionEnd
      continue
    }
    if (character === "(" || character === "[") {
      nesting++
      if (
        character === "(" &&
        kept === undefined &&
        keepsParentheses?.(position) === true
      ) {
        kept = { depth: nesting, range: [position, to] }
        current.keptParentheses.push(kept.range)
      }
    } else if ((character === ")" || character === "]") && nesting > 0) {
      if (kept?.depth === nesting) {
        kept.range[1] = position + 1
        kept = undefined
      }
      nesting--
    } else if (character === "{" && nesting === 0) {
      for (const style of waiting) style.role = "selector"
      waiting = []
      braces++
    } else if (character === "}" && nesting === 0 && braces > 0) {
      braces--
      if (braces === 0) textStart = position + 1
    } else if (character === ":" && current.colon === -1) {
      current.colon = position
      if (braces > 0) current.role = "declaration"
      else if (nesting > 0) current.role = "inside"
      else if (!isCustomPropertyName(textRead(source, textStart, position)))
        waiting.push(current)
    } else if (endsStyle(source, position, escapesComma)) {
      endStyle(position, position + 1)
    }
    position++
  }
  readings.push(current)
  return readings
}

/** A `StyleReading` that `readStyles` has not finished. */
interface StyleReadingInProgress {
  readonly start: number
  colon: number
  role: StyleColonRole
  readonly continuedUntil: number
  readonly startsInString: boolean
  readonly startsInKeptRegion: boolean
  readonly keptParentheses: Range[]
}

/** The reading of a style that starts at `start`, before any `:` is read. */
function beginReading(
  start: number,
  continuedUntil: number,
  startsInString = false,
  startsInKeptRegion = false,
): StyleReadingInProgress {
  return {
    start,
    colon: -1,
    role: "declaration",
    continuedUntil,
    startsInString,
    startsInKeptRegion,
    keptParentheses: [],
  }
}

/**
 * Whether the region `[start, end)` that `endOfStyleRegion` found at `start` is
 * a comment, or the parentheses of `url(` with whatever stands in them.
 */
function isCommentOrUrl(source: Source, start: number, end: number): boolean {
  return (
    endOfStyleMark(source, start, end, "/*") !== undefined ||
    endOfStyleMark(source, start, end, "url(") !== undefined
  )
}

/**
 * The range of the string in the region `[start, end)` that
 * `endOfStyleRegion` found at `start`: the region itself where it is a string,
 * and the string after `url(` and whitespace where the region is a `url(` that
 * holds one. A comment, a `url(` without a string, and anything else hold none.
 */
function findStringIn(
  source: Source,
  start: number,
  end: number,
): Range | undefined {
  const { text } = source

  /** Whether CSS reads a quote at `at`. */
  function isQuote(at: number): boolean {
    const [character] = readCssCharacter(source, at, end)
    return character === '"' || character === "'"
  }

  if (isQuote(start)) return [start, end]
  const urlStart = endOfStyleMark(source, start, end, "url(")
  if (urlStart === undefined) return undefined
  let quoteAt = skipRemoved(source, urlStart)
  while (quoteAt < end && isCssWhitespace(text[quoteAt]))
    quoteAt = skipRemoved(source, quoteAt + 1)
  if (quoteAt >= end || !isQuote(quoteAt)) return undefined
  return [quoteAt, endOfQuoted(source, quoteAt, end)]
}

/**
 * Whether the text before a `:` is the name of a custom property: a name that
 * starts with `--` and holds no space or tab, spaces, tabs, U+2028, and U+2029
 * at its ends left out, since a printed style has none of them there
 * (docs/block.md, Styles). CSS reads the value of a custom property as it is,
 * so a `{` in it opens no rule.
 */
function isCustomPropertyName(text: string): boolean {
  let start = 0
  let end = text.length
  while (start < end && isSpaceTabOrSeparator(text[start])) start++
  while (end > start && isSpaceTabOrSeparator(text[end - 1])) end--
  const name = text.slice(start, end)
  return (
    name.startsWith("--") &&
    ![...name].some((character) => isSpaceOrTab(character))
  )
}

/** Whether a character is a hexadecimal digit. */
export function isHexDigit(character: string | undefined): boolean {
  return character !== undefined && "0123456789abcdefABCDEF".includes(character)
}

/**
 * The character that CSS reads at `position`, and the offset after it: the
 * character there, or the one that an entity there writes, which mermaid.js
 * turns into it before CSS reads the text (`#34;` and `#quot;` are a `"`, see
 * `characterOfEntity`). An entity whose `;` the line rule ignores is none.
 */
function readCssCharacter(
  source: Source,
  position: number,
  end: number,
): readonly [character: string, next: number] {
  const character = source.text[position]
  if (character === "#") {
    let name = ""
    let index = skipRemoved(source, position + 1)
    while (index < end && isWordCharacter(source.text[index])) {
      name += source.text[index]
      index = skipRemoved(source, index + 1)
    }
    const written =
      index < end && source.text[index] === ";"
        ? characterOfEntity(name)
        : undefined
    if (written !== undefined) return [written, index + 1]
  }
  return [character, position + 1]
}

/** The offset after the string that starts with the quote at `quoteAt`. */
function endOfQuoted(source: Source, quoteAt: number, end: number): number {
  const [quote, start] = readCssCharacter(source, quoteAt, end)
  let index = skipRemoved(source, start)
  while (index < end) {
    const [character, next] = readCssCharacter(source, index, end)
    if (character === quote) return next
    // The character after a backslash is part of the string.
    index = skipRemoved(source, next)
    if (character === "\\" && index < end)
      index = skipRemoved(source, readCssCharacter(source, index, end)[1])
  }
  return end
}

/** The offset after the `)` that closes the `url(` whose text starts at `from`. */
function endOfUrl(source: Source, from: number, end: number): number {
  for (let index = from; index < end; index++) {
    index = skipRemoved(source, index)
    if (index >= end) break
    const [character, next] = readCssCharacter(source, index, end)
    if (character === "\\") index = skipRemoved(source, next)
    else if (character === '"' || character === "'")
      index = endOfQuoted(source, index, end) - 1
    else if (character === ")") return next
    else index = next - 1
  }
  return end
}

/**
 * Whether mermaid.js 10.9.8 reads a `style` statement of a state diagram as a
 * state with a description, and so draws its text as it is: it has no `style`
 * statement there, and a line `style A fill:#ABC` is the states `style` and `A`
 * and the description `#ABC` of the state `fill`. It reads the line so where the
 * styles hold one `:` at most, in whichever style: a second `:` is a syntax
 * error. The characters of such a line stay as written where they would be
 * drawn (docs/state.md, Whitespace between tokens).
 */
export function readsStyleAsDescription(
  source: Source,
  styles: readonly ({ readonly range: readonly [number, number] } | null)[],
): boolean {
  const text = styles
    .map((style) => (style === null ? "" : textRead(source, ...style.range)))
    .join(",")
  return text.indexOf(":") === text.lastIndexOf(":")
}

/**
 * How a style reads whitespace beside a color: ER drops ASCII whitespace,
 * requirement drops spaces, and other styles keep the whitespace of CSS, a
 * space, a tab, and a form feed, as word boundaries. Other characters continue
 * the word, including Unicode whitespace kept in a value
 * (docs/compatibility.md, Colors that are drawn the same).
 */
function styleWordWhitespace(
  source: Source,
  character: string,
): "removed" | "boundary" | undefined {
  switch (source.root.body.type) {
    case "ErDiagram":
      return " \t\r\n\v\f".includes(character) ? "removed" : undefined
    case "RequirementDiagram":
      return character === " " ? "removed" : undefined
    default:
      return isCssWhitespace(character) ? "boundary" : undefined
  }
}

/**
 * Whether only characters that mermaid.js trims from the end of a style follow
 * `offset`, up to a `,` or the end of the style at `end`: an ER and a block
 * diagram take each style without the whitespace at its ends, also a no-break
 * space, another wide space, U+2028, and U+2029 (docs/er.md and docs/block.md,
 * Colors).
 */
function isTrimmedToEnd(source: Source, offset: number, end: number): boolean {
  const { type } = source.root.body
  if (type !== "ErDiagram" && type !== "BlockDiagram") return false
  let position = nextStyleRead(source, offset, end)
  while (position < end && source.text[position].trim() === "")
    position = nextStyleRead(source, position + 1, end)
  return position >= end || source.text[position] === ","
}

/** The next character of a style, without removed regions or dropped whitespace. */
function nextStyleRead(source: Source, offset: number, end: number): number {
  let position = skipRemoved(source, offset)
  while (
    position < end &&
    styleWordWhitespace(source, source.text[position]) === "removed"
  )
    position = skipRemoved(source, position + 1)
  return position
}

/** The previous character of a style, without removed regions or dropped whitespace. */
function previousStyleRead(
  source: Source,
  offset: number,
  start: number,
): number {
  let position = previousRead(source, offset)
  while (
    position >= start &&
    styleWordWhitespace(source, source.text[position]) === "removed"
  )
    position = previousRead(source, position)
  return position
}

/**
 * The edits that print each color in the text of a style, at `[start, end)`,
 * in lower case: a `#` and 3, 4, 6, or 8 hexadecimal digits, as CSS reads a
 * color, and as the CSS formatter of Prettier prints it (docs/compatibility.md,
 * Colors that are drawn the same). It is a color only as a word of its own: it
 * starts the read text or follows a word boundary, a `:`, a `,`, or a `(`, and
 * ends the read text or is followed by a word boundary, a `,`, a `)`, or a `!`,
 * or by the `;` that ends the text, which the line rule of mermaid.js ignores.
 * A `;` inside the text can make it the placeholder of an entity (`#f00;`, or the
 * word `#f00stroke` once the `;` is taken away, common.md, `style` and `classDef`
 * lines). A longer or shorter run of digits is no color, and nothing inside a
 * string, a comment, the parentheses of `url(`, or after a backslash is one.
 * The colors are looked for from `from`, where a string, a comment, or `url(`
 * that a style before this one opens ends.
 */
export function styleColorEdits(
  source: Source,
  start: number,
  end: number,
  from: number = start,
): TextEdit[] {
  const { text } = source
  const edits: TextEdit[] = []
  let position = Math.max(start, from)
  while (position < end) {
    const read = nextStyleRead(source, position, end)
    if (read !== position) {
      position = read
      continue
    }
    const regionEnd = endOfStyleRegion(source, position, end)
    const character = text[position]
    if (regionEnd !== undefined) {
      position = regionEnd
    } else if (character === "#") {
      const digitPositions: number[] = []
      let digitsEnd = nextStyleRead(source, position + 1, end)
      while (digitsEnd < end && isHexDigit(text[digitsEnd])) {
        digitPositions.push(digitsEnd)
        digitsEnd = nextStyleRead(source, digitsEnd + 1, end)
      }
      const digits = digitPositions.length
      // The characters beside the color are the ones that the lexer reads: the
      // `;` that ends the text, which the line rule ignores, is not one.
      const beforeAt = previousStyleRead(source, position, start)
      const before = beforeAt < start ? undefined : text[beforeAt]
      const after = digitsEnd < end ? text[digitsEnd] : undefined
      if (
        (digits === 3 || digits === 4 || digits === 6 || digits === 8) &&
        (before === undefined ||
          styleWordWhitespace(source, before) === "boundary" ||
          ":,(".includes(before)) &&
        (after === undefined ||
          styleWordWhitespace(source, after) === "boundary" ||
          ",)!".includes(after) ||
          isTrimmedToEnd(source, digitsEnd, end))
      ) {
        // Edit only the written digits: a directive between them stays whole.
        for (const digit of digitPositions) {
          const lower = text[digit].toLowerCase()
          if (lower !== text[digit])
            edits.push({ range: [digit, digit + 1], replacement: lower })
        }
      }
      position = digitsEnd
    } else position++
  }
  return edits
}
