/**
 * How the formatter reads the CSS that a setting or a statement gives to a
 * diagram, to know whether it declares `white-space` or `white-space-collapse`,
 * the two properties that keep the runs of a text (docs/compatibility.md, Runs
 * of whitespace in a text that are drawn the same). One reading serves the
 * theme CSS of the settings and the rules that a `classDef` adds to the style
 * sheet (see `styled-texts.ts`).
 */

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

/** How a text of CSS is read. */
export interface CssReading {
  /**
   * Whether the text starts inside the block of a rule, as the styles of a
   * `classDef` do: its declarations stand there, and a `}` ends the rule.
   * Otherwise the text starts where a rule can start, and a declaration counts
   * only inside the `{ … }` of a rule.
   */
  readonly startsInRule: boolean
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
   * starts in has closed (`startsInRule`): a rule of its own, with the
   * selector that the text writes.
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
  scanDeclarations(css, reading, (name, value, afterClose) => {
    if (
      propertiesOfWhiteSpace.has(name.toLowerCase()) &&
      !valuesThatCollapseRuns.has(withoutImportance(value))
    ) {
      anywhere = true
      afterRuleCloses ||= afterClose
    }
  })
  return { anywhere, afterRuleCloses }
}

/**
 * Where each `[` stands that CSS reads as the start of a pair, and so of an
 * attribute selector: outside a comment, a string, and the text of a `url(`
 * that holds no string, and not written by an escape.
 */
export function findOpeningBrackets(css: string): readonly number[] {
  const reading: CssReading = { startsInRule: false, joinsComments: false }
  const brackets: number[] = []
  let index = 0
  while (index < css.length) {
    const character = css.charAt(index)
    const [name, nameEnd] = readName(css, index, reading)
    if (nameEnd > index) {
      index = startsUnquotedUrl(css, nameEnd, name)
        ? readUnquotedUrl(css, nameEnd + 1)[1]
        : nameEnd
    } else if (css.startsWith("/*", index)) {
      index = skipComment(css, index)
    } else if (character === '"' || character === "'") {
      index = readString(css, index, character)[1]
    } else if (character === "\\") {
      index = readCssEscape(css, index)[1]
    } else {
      if (character === "[") brackets.push(index)
      index++
    }
  }
  return brackets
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

/**
 * Calls `visit` with the name and the value of each declaration, in the form
 * that CSS reads them (escapes replaced by their characters, a comment as
 * whitespace or as nothing, a string and a parenthesis as written), and whether
 * it stands after the rule that the text starts in has closed.
 */
function scanDeclarations(
  css: string,
  reading: CssReading,
  visit: (name: string, value: string, afterClose: boolean) => void,
): void {
  let index = 0
  let depth = reading.startsInRule ? 1 : 0
  let ruleClosed = false
  for (;;) {
    index = skipSpaceCommentsAndSemicolons(css, index)
    if (index >= css.length) return
    const character = css[index]
    if (character === "{" || character === "}") {
      index++
      depth += character === "{" ? 1 : -1
      if (depth < 0) depth = 0
      if (character === "}" && depth === 0 && reading.startsInRule) {
        ruleClosed = true
      }
      continue
    }
    if (depth === 0) {
      index = readComponentValues(css, index, "", reading)[1]
      continue
    }
    const [name, nameEnd] = readName(css, index, reading)
    index = skipSpaceAndComments(css, nameEnd)
    if (name !== "" && css[index] === ":") {
      const [value, valueEnd] = readComponentValues(css, index + 1, "", reading)
      index = valueEnd
      // A `{` after the value starts a rule that the name began, as in
      // `a:hover { … }`: the text is no declaration, and its block is read.
      if (css[index] !== "{") visit(name, value, ruleClosed)
    } else {
      index = readComponentValues(css, index, "", reading)[1]
    }
  }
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
 * whitespace in it, or nothing where comments join.
 */
function readComponentValues(
  css: string,
  from: number,
  closer: string,
  reading: CssReading,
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
      const [pair, end] = readPair(css, index, text, reading)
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
): Read {
  const opening = css.charAt(from)
  const closing = { "(": ")", "[": "]", "{": "}" }[opening] ?? ""
  const start = from + 1
  if (startsUnquotedUrl(css, from, before)) {
    const [url, end] = readUnquotedUrl(css, start)
    return [opening + url, end]
  }
  const [inner, innerEnd] = readComponentValues(css, start, closing, reading)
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
