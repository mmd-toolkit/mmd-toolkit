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
 *   `attribute-selectors.ts`).
 */
import { appendItems } from "./collections.ts"
import { isWordCharacter } from "./source.ts"

/** The properties of CSS that keep the runs of a text. */
const propertiesOfWhiteSpace: ReadonlySet<string> = new Set([
  "white-space",
  "white-space-collapse",
])

/**
 * The words of a value of those properties that collapse the runs of a text, as
 * the default value does: `white-space` takes `normal`, `pre-line`, and the
 * words of `white-space-collapse` and of `text-wrap-mode` that collapse
 * (`collapse`, `preserve-breaks`, `wrap`, `nowrap`), alone or together
 * (`nowrap collapse`, `preserve-breaks nowrap`). A value with any other word,
 * `var(--w, pre)` and an invalid one included, can keep them: `preserve
 * nowrap` does.
 */
const wordsThatCollapseRuns: ReadonlySet<string> = new Set([
  "normal",
  "nowrap",
  "wrap",
  "pre-line",
  "collapse",
  "preserve-breaks",
])

/**
 * Where a text of CSS starts:
 *
 * - `sheet`: where a rule can start, as `themeCSS` does, inside the rule of the
 *   figure, where mermaid.js writes the text;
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
   * Whether a version that counts compiles the style sheet with the stylis of
   * 11.7.0 to 11.14.0, which reads the comments differently from CSS: `//` and
   * the rest of its line is a comment, and a comment inside the name of a
   * property joins its letters (`white/* x *\/-space` is the property). The
   * other versions read neither, and `//` is characters of a name or of a value,
   * and the comment ends a name. The text is read both ways, and a declaration
   * stands where either finds it.
   */
  readonly readsStylisComments: boolean
}

/**
 * Where a declaration stands: the offsets in the text of the `{` that open the
 * blocks that it stands in, the outermost first. The rule that a text of `rule`
 * or `value` starts in has no `{` in the text, so `ruleOfText` stands for it.
 */
export type DeclarationPlace = readonly number[]

/** The offset that stands for the rule that a text of `rule` or `value` starts in. */
export const ruleOfText = -1

/**
 * Whether the declaration stands directly in the rule that the text starts in
 * (`rule`, `value`): the selector of that rule reaches it, and no other block
 * is between them.
 */
export function isDirectlyInRuleOfText(place: DeclarationPlace): boolean {
  return place.length === 1 && place[0] === ruleOfText
}

/**
 * Where the text of a style sheet declares `white-space` or
 * `white-space-collapse` with a value that can keep the runs of a text, one
 * place for each declaration. The text is read from its start, as CSS reads
 * it: a comment, a string, an escape, a parenthesis, and a block are read where
 * they stand, so the name in a comment, in a string, in a value
 * (`font-family: white-space`), after the end of a declaration that has no `;`
 * (`color: red white-space: pre` is one declaration of `color`), after the `}`
 * that ends the rule the text starts in, outside the `{ … }` of another rule,
 * and in the name of a longer property (`white-space-x`)
 * declares none, and an escape writes a character of a name or of a value and
 * never ends one: the `:`, the `;`, the `}`, and the whitespace that `\3a `
 * writes are no syntax. The property is named in any case. Where the selector
 * of a rule reaches is not read.
 */
export function findWhiteSpaceDeclarations(
  css: string,
  reading: CssReading,
): readonly DeclarationPlace[] {
  return (reading.readsStylisComments ? [false, true] : [false]).flatMap(
    (stylis) => findDeclarations(css, reading.startsIn, stylis),
  )
}

/**
 * Where the text declares a property that keeps the runs of a text, with the
 * comments read as the stylis of 11.7.0 to 11.14.0 reads them or as CSS does
 * (`stylis`, see `CssReading.readsStylisComments`).
 */
function findDeclarations(
  css: string,
  startsIn: CssStart,
  stylis: boolean,
): readonly DeclarationPlace[] {
  const places: DeclarationPlace[] = []
  scanCss(css, startsIn, stylis, {
    declaration(name, value, place) {
      if (keepsRuns(name, value)) places.push([...place])
    },
  })
  return places
}

/**
 * Where each `[` stands in the selector of a rule, that is, in the text before
 * its `{`: outside a comment, a string, and the text of a `url(` that holds no
 * string, and not written by an escape. A `[` in the value of a declaration, and
 * in a text that no `{` follows, is in no selector. The comments are read as
 * `reading` says (`CssReading.readsStylisComments`), and a `[` that both
 * readings find is listed twice.
 */
export function findSelectorBrackets(
  css: string,
  reading: CssReading,
): readonly number[] {
  return (reading.readsStylisComments ? [false, true] : [false]).flatMap(
    (stylis) => findBracketsOfSelectors(css, reading.startsIn, stylis),
  )
}

/**
 * Where each `[` stands in the selector of a rule, with the comments read as the
 * stylis of 11.7.0 to 11.14.0 reads them or as CSS does (`stylis`, see
 * `CssReading.readsStylisComments`).
 */
function findBracketsOfSelectors(
  css: string,
  startsIn: CssStart,
  stylis: boolean,
): readonly number[] {
  const found: number[] = []
  scanCss(css, startsIn, stylis, {
    selector(brackets) {
      appendItems(found, brackets)
    },
  })
  return found
}

/** Whether a declaration is one of a property that keeps the runs of a text. */
function keepsRuns(name: string, value: string): boolean {
  return propertiesOfWhiteSpace.has(name.toLowerCase()) && !collapsesRuns(value)
}

/**
 * Whether the block `{ … }` that a text of declarations stands in declares a
 * property that keeps the runs of a text, where the block is a rule of its own,
 * as in the versions that insert each rule into a style sheet one at a time
 * (`styled-texts.ts`). What the declarations leave open, a comment, a string,
 * or a parenthesis, ends with the block, and the declarations before it stand.
 * Two things make the block no rule that declares anything:
 *
 * - its braces are not balanced, counted as they stand in the text, with the
 *   ones in a string and in a comment, which mermaid.js replaces by an empty
 *   block;
 * - a `}` closes it before its end, so that the text is two rules, which the
 *   style sheet refuses to insert and the diagram is rejected.
 */
export function declaresInOneRule(declarations: string): boolean {
  if (!hasBalancedBraces(`{${declarations} ;}`)) return false
  let declares = false
  let closesEarly = false
  scanCss(`${declarations} ;`, "rule", false, {
    declaration(name, value, place) {
      if (keepsRuns(name, value) && isDirectlyInRuleOfText(place)) {
        declares = true
      }
    },
    blockEnd(depth) {
      if (depth === 0) closesEarly = true
    },
  })
  return declares && !closesEarly
}

/**
 * Whether the `{` and the `}` of a text are balanced as `sanitizeCss` of
 * mermaid.js counts them: one by one, wherever they stand, with no `}` before
 * the `{` that it closes.
 */
export function hasBalancedBraces(text: string): boolean {
  let depth = 0
  for (const character of text) {
    if (character === "{") depth++
    if (character === "}") depth--
    if (depth < 0) return false
  }
  return depth === 0
}

/**
 * Whether the words of a value of a property of `propertiesOfWhiteSpace` all
 * collapse the runs of a text (see `wordsThatCollapseRuns`). A value without a
 * word does not.
 */
function collapsesRuns(value: string): boolean {
  const words: string[] = []
  let word = ""
  for (const character of withoutImportance(value)) {
    if (isWhitespaceOfCss(character)) {
      if (word !== "") words.push(word)
      word = ""
    } else {
      word += character
    }
  }
  if (word !== "") words.push(word)
  return (
    words.length > 0 && words.every((item) => wordsThatCollapseRuns.has(item))
  )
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
   * nothing, a string and a parenthesis as written), and the blocks that it
   * stands in.
   */
  declaration?(name: string, value: string, place: DeclarationPlace): void
  /**
   * The index of each `[` that opens a pair in the text before the `{` of a
   * rule.
   */
  selector?(brackets: readonly number[]): void
  /** A `}` that ends a block, with the number of blocks that it stands in after it. */
  blockEnd?(depth: number): void
}

/**
 * Reads the text of CSS from its start (`startsIn`), and calls `visitor` for its
 * parts. `stylis` tells that the comments are read as the stylis of 11.7.0 to
 * 11.14.0 reads them (`CssReading.readsStylisComments`).
 */
function scanCss(
  css: string,
  startsIn: CssStart,
  stylis: boolean,
  visitor: CssVisitor,
): void {
  let index = startsIn === "value" ? skipStartOfValue(css, stylis) : 0
  // mermaid.js writes a style sheet into the rule of the figure, so every text
  // starts in that rule, and only a `}` leaves it.
  const openings: number[] = [ruleOfText]
  for (;;) {
    index = skipSpaceCommentsAndSemicolons(css, index, stylis)
    if (index >= css.length) return
    const character = css[index]
    if (character === "{") {
      openings.push(index)
      index++
      continue
    }
    if (character === "}") {
      openings.pop()
      visitor.blockEnd?.(openings.length)
      index++
      continue
    }
    const brackets: number[] = []
    if (openings.length === 0) {
      index = readComponentValues(css, index, "", stylis, brackets)[1]
    } else {
      const start = index
      const [name, nameEnd] = readName(css, index, stylis)
      index = skipSpaceAndComments(css, nameEnd, stylis)
      if (name !== "" && css[index] === ":") {
        const [value, valueEnd] = name.startsWith("--")
          ? readCustomPropertyValue(css, index + 1, stylis)
          : readComponentValues(css, index + 1, "", stylis, brackets)
        index = valueEnd
        // A `{` after the value starts a rule that the name began, as in
        // `a:hover { … }`: the text is no declaration, and its block is read.
        if (css[index] !== "{") visitor.declaration?.(name, value, openings)
      } else {
        // The text is no declaration. It is read again from its start, so that
        // a name that a `(` follows, as `url(`, is the function that it is.
        index = readComponentValues(css, start, "", stylis, brackets)[1]
      }
    }
    if (css[index] === "{") visitor.selector?.(brackets)
  }
}

/**
 * The index after the value that the text starts in (`value`), and after its
 * block, if it has one.
 */
function skipStartOfValue(css: string, stylis: boolean): number {
  const end = readComponentValues(css, 0, "", stylis, [])[1]
  return css[end] === "{" ? readPair(css, end, "", stylis, [])[1] : end
}

/** The index after the whitespace, the comments, and the `;` that stand there. */
function skipSpaceCommentsAndSemicolons(
  css: string,
  from: number,
  stylis: boolean,
): number {
  let index = from
  for (;;) {
    index = skipSpaceAndComments(css, index, stylis)
    if (css[index] !== ";") return index
    index++
  }
}

/** The index after the whitespace and the comments. An unclosed one runs to the end. */
export function skipSpaceAndComments(
  css: string,
  from: number,
  stylis: boolean,
): number {
  let index = from
  for (;;) {
    if (isWhitespaceOfCss(css.charAt(index))) index++
    else if (startsComment(css, index, stylis)) index = skipComment(css, index)
    else return index
  }
}

/**
 * Whether a comment starts at `index`: `/*`, and with `stylis` `//` too, which
 * stylis reads wherever it is outside a string and a pair of brackets.
 */
function startsComment(css: string, index: number, stylis: boolean): boolean {
  return css.startsWith("/*", index) || (stylis && css.startsWith("//", index))
}

/**
 * The index after the comment that starts at `index`: a `/*` ends at the next
 * `*` and `/` together, a `//` ends after its line feed, and neither a carriage
 * return nor a form feed ends it. An unclosed one runs to the end.
 */
function skipComment(css: string, index: number): number {
  if (css.startsWith("//", index)) {
    const lineEnd = css.indexOf("\n", index + 2)
    return lineEnd === -1 ? css.length : lineEnd + 1
  }
  const close = css.indexOf("*/", index + 2)
  return close === -1 ? css.length : close + 2
}

/**
 * The name of a property, which ends at a character that a name does not have.
 * An escape writes a character of it, and a comment ends it, except where
 * comments join the letters.
 */
function readName(css: string, from: number, stylis: boolean): Read {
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
    } else if (stylis && startsComment(css, index, true)) {
      index = skipComment(css, index)
    } else {
      return [name, index]
    }
  }
}

/**
 * The value of a custom property that stands from the index. CSS and stylis
 * read a `{ … }` in it as a part of it, so it ends only at a `;` or a `}`
 * outside its braces: nothing in it is a declaration or a selector.
 */
function readCustomPropertyValue(
  css: string,
  from: number,
  stylis: boolean,
): Read {
  let [value, index] = readComponentValues(css, from, "", stylis, [])
  let depth = 0
  while (index < css.length) {
    const character = css[index]
    if (depth === 0 && character !== "{") break
    if (character === "{") depth++
    if (character === "}") depth--
    const [rest, end] = readComponentValues(css, index + 1, "", stylis, [])
    value += character + rest
    index = end
  }
  return [value, index]
}

/**
 * The text of the component values that stand from the index: a value, or the
 * prelude of a rule. It ends before a `;`, `{`, or `}` that stands outside a
 * string, a comment, and a parenthesis, bracket, or brace pair (`closer` is
 * empty), or before the character `closer` that ends such a pair. A comment is
 * whitespace in it, or nothing where comments join. A `//` is a comment only
 * outside a pair, where stylis reads it. The index of each `[` that opens a pair
 * is added to `brackets`.
 */
function readComponentValues(
  css: string,
  from: number,
  closer: string,
  stylis: boolean,
  brackets: number[],
): Read {
  let index = from
  let text = ""
  while (index < css.length) {
    const character = css[index]
    if (character === closer) break
    if (closer === "" && ";{}".includes(character)) break
    if (startsComment(css, index, stylis && closer === "")) {
      index = skipComment(css, index)
      text += stylis ? "" : " "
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
      const [pair, end] = readPair(css, index, text, stylis, brackets)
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
  stylis: boolean,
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
    stylis,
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
 * The text with each entity replaced by its character, for the names that
 * `characterOfEntity` knows, between a `#` and a `;`. An entity of another
 * name stays as written. A hexadecimal color that ends a style (`fill:#333;`)
 * is read as the character of that number, which is no character of the word.
 */
export function decodeEntities(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    if (text[index] === "#") {
      let end = index + 1
      while (isWordCharacter(text.charAt(end))) end++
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
      while (isWordCharacter(text.charAt(end))) end++
      if (end > index + 1 && text.charAt(end) === ";") {
        index = end + 1
        continue
      }
    }
    index++
  }
  return text
}

/** The characters that HTML writes by these names. */
const namedCharacters: ReadonlyMap<string, string> = new Map([
  ["apos", "'"],
  ["ast", "*"],
  ["bsol", "\\"],
  ["lpar", "("],
  ["midast", "*"],
  ["QUOT", '"'],
  ["quot", '"'],
  ["rpar", ")"],
  ["sol", "/"],
])

/**
 * The character that the name of an entity writes, or undefined where it
 * writes none that the formatter knows: decimal digits are the code of the
 * character, and the names are those of the characters that open or close a
 * string, a comment, or `url(`, and of the `\`.
 */
export function characterOfEntity(name: string): string | undefined {
  const named = namedCharacters.get(name)
  if (named !== undefined) return named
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
