/**
 * How the formatter reads the CSS that a setting or a statement gives to a
 * diagram. One reading serves the style sheets of the settings (see
 * `settings.ts`) and the rules that a `classDef` adds to the style sheet (see
 * `styled-texts.ts`), and answers two questions:
 *
 * - whether the CSS declares `white-space` or `white-space-collapse`, the two
 *   properties that keep the runs of a text (docs/compatibility.md, Runs of
 *   whitespace in a text that are drawn the same);
 * - where the selectors of its rules hold a `[`, which can compare the text of a
 *   class (docs/compatibility.md, Class texts that CSS can read; see
 *   `class-attribute.ts`).
 */

import { appendItems } from "./collections.ts"

/** The properties of CSS that keep the runs of a text. */
const propertiesOfWhiteSpace: ReadonlySet<string> = new Set([
  "white-space",
  "white-space-collapse",
])

/**
 * The values of those properties that collapse the runs of a text, as the
 * default value does. Any other value, `var(--w, pre)` and an invalid one
 * included, can keep them.
 */
const valuesThatCollapseRuns: ReadonlySet<string> = new Set([
  "normal",
  "nowrap",
  "pre-line",
  "collapse",
  "preserve-breaks",
])

/**
 * Where a text of CSS starts:
 *
 * - `sheet`: where a rule can start, as `themeCSS` does; a declaration counts
 *   only inside the `{ … }` of a rule;
 * - `rule`: inside the block of a rule, as the styles of a `classDef` do: its
 *   declarations stand there, and a `}` ends the rule;
 * - `value`: inside the value of a declaration of a rule, as `fontFamily` does:
 *   the value ends at its first `;`, and the text after it is inside the rule. A
 *   block before that `;` belongs to the value, which is then no declaration and
 *   no rule (`arial, a { … }`).
 */
export type CssStart = "sheet" | "rule" | "value"

/** How a text of CSS is read. */
export interface CssReading {
  readonly startsIn: CssStart
  /**
   * Whether a comment inside the name of a property joins its letters:
   * 11.7.0 and 11.8.1 read `white/* x *\/-space` as the property, and the other
   * versions read two names. A comment stands for whitespace otherwise.
   */
  readonly joinsComments: boolean
}

/** Where the text of CSS declares a property that keeps the runs of a text. */
export interface WhiteSpaceDeclarations {
  /** Whether a declaration of the property stands anywhere in a block. */
  readonly anywhere: boolean
  /**
   * Whether one stands in a block that starts after the rule that the text
   * starts in (`rule`) has closed: a rule of its own, with the selector that the
   * text writes.
   */
  readonly afterRuleCloses: boolean
}

/**
 * Where the text of a style sheet declares `white-space` or
 * `white-space-collapse` with a value that can keep the runs of a text. The
 * text is read from its start, as CSS reads it: a comment, a string, an escape,
 * a parenthesis, and a block are read where they stand, so the name in a
 * comment, in a string, in a value (`font-family: white-space`), after the end
 * of a declaration that has no `;` (`color: red white-space: pre` is one
 * declaration of `color`), outside the `{ … }` of a rule, and in the name of a
 * longer property (`white-space-x`) declares none, and an escape writes a
 * character of a name or of a value and never ends one: the `:`, the `;`, the
 * `}`, and the whitespace that `\3a ` writes are no syntax. The property is
 * named in any case. Where the selector of a rule reaches is not read.
 */
export function findWhiteSpaceDeclarations(
  css: string,
  reading: CssReading,
): WhiteSpaceDeclarations {
  let anywhere = false
  let afterRuleCloses = false
  scanCss(css, reading, {
    declaration(name, value, afterClose) {
      if (
        propertiesOfWhiteSpace.has(name.toLowerCase()) &&
        !valuesThatCollapseRuns.has(withoutImportance(value))
      ) {
        anywhere = true
        afterRuleCloses ||= afterClose
      }
    },
  })
  return { anywhere, afterRuleCloses }
}

/**
 * Where each `[` stands in the selector of a rule, that is, in the text before
 * its `{`: outside a comment, a string, and the text of a `url(` that holds no
 * string, and not written by an escape. A `[` in the value of a declaration, and
 * in a text that no `{` follows, is in no selector. Of a text that starts inside
 * a rule (`rule`), only the selectors after that rule has closed count: a rule
 * nested in the rule of a class selects among the elements inside the element
 * that has the class, where mermaid.js writes no class of the diagram.
 */
export function findSelectorBrackets(
  css: string,
  startsIn: CssStart,
): readonly number[] {
  const found: number[] = []
  scanCss(
    css,
    { startsIn, joinsComments: false },
    {
      selector(brackets, afterClose) {
        if (startsIn !== "rule" || afterClose) appendItems(found, brackets)
      },
    },
  )
  return found
}

/**
 * The value in lower case, trimmed, without `!important` after it, which
 * takes whitespace and comments (read as whitespace) between the `!` and the
 * word.
 */
function withoutImportance(value: string): string {
  const lower = value.trim().toLowerCase()
  if (!lower.endsWith("important")) return lower
  const beforeWord = lower.slice(0, -"important".length).trimEnd()
  return beforeWord.endsWith("!") ? beforeWord.slice(0, -1).trimEnd() : lower
}

/**
 * The text that a reader took from a text of CSS, and the index where it
 * stopped.
 */
type Read = readonly [text: string, end: number]

/** What `scanCss` calls for the parts of a text of CSS, in their order. */
interface CssVisitor {
  /**
   * The name and the value of a declaration, in the form that CSS reads them
   * (escapes replaced by their characters, a comment as whitespace or as
   * nothing, a string and a parenthesis as written), and whether it stands after
   * the rule that the text starts in (`rule`) has closed.
   */
  declaration?(name: string, value: string, afterClose: boolean): void
  /**
   * The index of each `[` that opens a pair in the text before the `{` of a
   * rule, and whether the rule stands after the one that the text starts in.
   */
  selector?(brackets: readonly number[], afterClose: boolean): void
}

/** Reads the text of CSS from its start, and calls `visitor` for its parts. */
function scanCss(css: string, reading: CssReading, visitor: CssVisitor): void {
  let index = reading.startsIn === "value" ? skipStartOfValue(css, reading) : 0
  let depth = reading.startsIn === "sheet" ? 0 : 1
  let ruleClosed = false
  for (;;) {
    index = skipSpaceCommentsAndSemicolons(css, index)
    if (index >= css.length) return
    const character = css[index]
    if (character === "{" || character === "}") {
      index++
      depth += character === "{" ? 1 : -1
      if (depth < 0) depth = 0
      if (character === "}" && depth === 0 && reading.startsIn === "rule") {
        ruleClosed = true
      }
      continue
    }
    const brackets: number[] = []
    const [name, nameEnd] =
      depth === 0 ? ["", index] : readName(css, index, reading)
    const colon = skipSpaceAndComments(css, nameEnd)
    if (name !== "" && css[colon] === ":") {
      const [value, valueEnd] = readComponentValues(
        css,
        colon + 1,
        "",
        reading,
        brackets,
      )
      index = valueEnd
      // A `{` after the value starts a rule that the name began, as in
      // `a:hover { … }`: the text is no declaration, and its block is read.
      if (css[index] !== "{") visitor.declaration?.(name, value, ruleClosed)
    } else {
      index = readComponentValues(css, colon, "", reading, brackets)[1]
    }
    if (css[index] === "{") visitor.selector?.(brackets, ruleClosed)
  }
}

/** The index after the value that the text starts in, and after its block, if it has one. */
function skipStartOfValue(css: string, reading: CssReading): number {
  const end = readComponentValues(css, 0, "", reading, [])[1]
  return css[end] === "{" ? readPair(css, end, "", reading, [])[1] : end
}

/** The index after the whitespace, the comments, and the `;` that stand there. */
function skipSpaceCommentsAndSemicolons(css: string, from: number): number {
  let index = from
  for (;;) {
    index = skipSpaceAndComments(css, index)
    if (css[index] !== ";") return index
    index++
  }
}

/** The index after the whitespace and the comments. An unclosed one runs to the end. */
export function skipSpaceAndComments(css: string, from: number): number {
  let index = from
  for (;;) {
    if (isWhitespaceOfCss(css.charAt(index))) index++
    else if (css.startsWith("/*", index)) index = skipComment(css, index)
    else return index
  }
}

/** The index after the comment that starts at `index`. */
function skipComment(css: string, index: number): number {
  const close = css.indexOf("*/", index + 2)
  return close === -1 ? css.length : close + 2
}

/**
 * The name of a property, which ends at a character that a name does not have.
 * An escape writes a character of it, and a comment ends it, except where
 * comments join the letters.
 */
function readName(css: string, from: number, reading: CssReading): Read {
  let index = from
  let name = ""
  for (;;) {
    const character = css.charAt(index)
    if (isCharacterOfCssName(character)) {
      name += character
      index++
    } else if (character === "\\") {
      const [written, end] = readCssEscape(css, index)
      if (written === "\\") return [name, index]
      name += written
      index = end
    } else if (reading.joinsComments && css.startsWith("/*", index)) {
      index = skipComment(css, index)
    } else {
      return [name, index]
    }
  }
}

/**
 * The text of the component values that stand from the index: a value, or the
 * prelude of a rule. It ends before a `;`, `{`, or `}` that stands outside a
 * string, a comment, and a parenthesis, bracket, or brace pair (`closer` is
 * empty), or before the character `closer` that ends such a pair. A comment is
 * whitespace in it, or nothing where comments join. The index of each `[` that
 * opens a pair is added to `brackets`.
 */
function readComponentValues(
  css: string,
  from: number,
  closer: string,
  reading: CssReading,
  brackets: number[],
): Read {
  let index = from
  let text = ""
  while (index < css.length) {
    const character = css[index]
    if (character === closer) break
    if (closer === "" && ";{}".includes(character)) break
    if (css.startsWith("/*", index)) {
      index = skipComment(css, index)
      text += reading.joinsComments ? "" : " "
    } else if (character === '"' || character === "'") {
      const [string, end] = readString(css, index, character)
      text += string
      index = end
    } else if (character === "\\") {
      const [written, end] = readCssEscape(css, index)
      text += written
      index = end
    } else if ("([{".includes(character)) {
      if (character === "[") brackets.push(index)
      const [pair, end] = readPair(css, index, text, reading, brackets)
      text += pair
      index = end
    } else {
      text += character
      index++
    }
  }
  return [text, index]
}

/**
 * The text of a pair from its opening character at `from` to its closing one,
 * which the end of the text can replace. The text of a `url(` that holds no
 * string is one token: its comments, quotes, and `;` are characters of it.
 */
function readPair(
  css: string,
  from: number,
  before: string,
  reading: CssReading,
  brackets: number[],
): Read {
  const opening = css.charAt(from)
  const closing = { "(": ")", "[": "]", "{": "}" }[opening] ?? ""
  const start = from + 1
  if (startsUnquotedUrl(css, from, before)) {
    const [url, end] = readUnquotedUrl(css, start)
    return [opening + url, end]
  }
  const [inner, innerEnd] = readComponentValues(
    css,
    start,
    closing,
    reading,
    brackets,
  )
  const closed = css[innerEnd] === closing
  return [
    opening + inner + (closed ? closing : ""),
    closed ? innerEnd + 1 : innerEnd,
  ]
}

/**
 * Whether the character at `from` is the `(` of a `url(` that holds no string;
 * `before` is the text before it.
 */
function startsUnquotedUrl(css: string, from: number, before: string): boolean {
  if (css[from] !== "(" || !endsWithUrlFunction(before)) return false
  let index = from + 1
  while (isWhitespaceOfCss(css.charAt(index))) index++
  return css[index] !== '"' && css[index] !== "'"
}

/** The characters of an unquoted URL from `start`, and its `)`. */
function readUnquotedUrl(css: string, start: number): Read {
  let index = start
  let text = ""
  while (index < css.length) {
    const character = css[index]
    index++
    text += character
    if (character === ")") break
    if (character === "\\" && index < css.length) {
      text += css[index]
      index++
    }
  }
  return [text, index]
}

/**
 * The text of a string from its opening quote at `from`. It ends at the
 * closing quote, which an escape does not close, or before a line break that no
 * `\` escapes.
 */
function readString(css: string, from: number, quote: string): Read {
  let index = from + 1
  let text = quote
  while (index < css.length) {
    const character = css[index]
    if (character === quote) return [text + character, index + 1]
    if (character === "\n" || character === "\r" || character === "\f") {
      return [text, index]
    }
    if (character === "\\") {
      const next = css.charAt(index + 1)
      if (next === "\n" || next === "\f") {
        index += 2
      } else if (next === "\r") {
        index += css.charAt(index + 2) === "\n" ? 3 : 2
      } else {
        const [written, end] = readCssEscape(css, index)
        text += written
        index = end
      }
      continue
    }
    text += character
    index++
  }
  return [text, index]
}

/** Whether the text ends with the name of the function `url`, in any case. */
function endsWithUrlFunction(text: string): boolean {
  return (
    text.toLowerCase().endsWith("url") &&
    !isCharacterOfCssName(text.charAt(text.length - 4))
  )
}

/** Whether the character can be part of the name of a property of CSS. */
function isCharacterOfCssName(character: string): boolean {
  return (
    character !== "" &&
    ((character >= "0" && character <= "9") ||
      (character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z") ||
      character === "-" ||
      character === "_" ||
      character >= "\u0080")
  )
}

/**
 * The text with each entity replaced by its character: `#`, the decimal digits
 * of a character or `bsol`, and `;`. An entity of another name stays as
 * written. A hexadecimal color that ends a style (`fill:#333;`) is read as the
 * character of that number, which is no character of the word.
 */
export function decodeEntities(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    if (text[index] === "#") {
      let end = index + 1
      while (isCharacterOfEntityName(text.charAt(end))) end++
      const character =
        text.charAt(end) === ";"
          ? characterOfEntity(text.slice(index + 1, end))
          : undefined
      if (character !== undefined) {
        decoded += character
        index = end + 1
        continue
      }
    }
    decoded += text[index]
    index++
  }
  return decoded
}

/**
 * The text without its first `;`, where an entity does not count: the `;` that
 * ends `#59;` or `#bsol;` is part of it, as mermaid.js, which turns each
 * `#name;` into a placeholder before it reads the text, sees no `;` there.
 */
export function withoutFirstSemicolon(text: string): string {
  let index = 0
  while (index < text.length) {
    if (text[index] === ";") return text.slice(0, index) + text.slice(index + 1)
    if (text[index] === "#") {
      let end = index + 1
      while (isCharacterOfEntityName(text.charAt(end))) end++
      if (end > index + 1 && text.charAt(end) === ";") {
        index = end + 1
        continue
      }
    }
    index++
  }
  return text
}

/** Whether the character is a letter, a digit, or `_`, as the name of an entity is. */
function isCharacterOfEntityName(character: string): boolean {
  return (
    (character >= "0" && character <= "9") ||
    (character >= "a" && character <= "z") ||
    (character >= "A" && character <= "Z") ||
    character === "_"
  )
}

/**
 * The character that the name of an entity writes, or undefined where it
 * writes none that the formatter knows: `bsol` is the `\`, and decimal digits
 * are the code of the character.
 */
function characterOfEntity(name: string): string | undefined {
  if (name === "bsol") return "\\"
  if (name === "") return undefined
  for (const digit of name) if (digit < "0" || digit > "9") return undefined
  const code = Number(name)
  return code <= 0x10ffff ? String.fromCodePoint(code) : undefined
}

/**
 * The character that the escape of CSS at `index` writes, and where the escape
 * ends: one to six hexadecimal digits and one whitespace after them are the
 * code of a character, and any other character after a `\` is itself. A `\`
 * before a line break, or at the end of the text, writes nothing and stays.
 */
export function readCssEscape(
  text: string,
  index: number,
): readonly [character: string, end: number] {
  let digitsEnd = index + 1
  while (digitsEnd < index + 7 && isHexDigit(text.charAt(digitsEnd)))
    digitsEnd++
  if (digitsEnd > index + 1) {
    const code = Number.parseInt(text.slice(index + 1, digitsEnd), 16)
    const character =
      code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)
        ? "�"
        : String.fromCodePoint(code)
    if (text.startsWith("\r\n", digitsEnd)) return [character, digitsEnd + 2]
    return [
      character,
      isWhitespaceOfCss(text.charAt(digitsEnd)) ? digitsEnd + 1 : digitsEnd,
    ]
  }
  const next = text.charAt(index + 1)
  return next === "" || next === "\n" || next === "\r" || next === "\f"
    ? ["\\", index + 1]
    : [next, index + 2]
}

/** Whether the character is a hexadecimal digit. */
function isHexDigit(character: string): boolean {
  return character !== "" && "0123456789abcdefABCDEF".includes(character)
}

/** Whether the character is whitespace in CSS, a line break included. */
function isWhitespaceOfCss(character: string): boolean {
  return character !== "" && " \t\n\r\f".includes(character)
}
