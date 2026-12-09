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
 * Whether the text of a style sheet declares a property of
 * `propertiesOfWhiteSpace`: its name, in any case, does not follow a character
 * of a name, and a `:` follows it, with the whitespace between. The text is
 * read as `decodeCssEscapes` leaves it, so that an escape is part of a name and
 * never ends it. A longer name (`white-space-x`) and the word in a value
 * (`font-family: white-space`) declare none.
 *
 * A comment between the letters of the name joins them where `joinsComments`
 * is true: 11.7.0 and 11.8.1 read the property without the comment, and the
 * other versions read two names. A comment stands for whitespace otherwise.
 */
export function declaresWhiteSpaceProperty(
  css: string,
  joinsComments: boolean,
): boolean {
  const lower = withoutCssComments(css, joinsComments ? "" : " ").toLowerCase()
  for (const property of propertiesOfWhiteSpace) {
    let from = 0
    for (;;) {
      const at = lower.indexOf(property, from)
      if (at === -1) break
      from = at + 1
      let colon = at + property.length
      while (isWhitespaceOfCss(lower.charAt(colon))) colon++
      if (
        !isCharacterOfCssName(lower.charAt(at - 1)) &&
        lower.charAt(colon) === ":"
      ) {
        return true
      }
    }
  }
  return false
}

/**
 * The text of a style sheet with each comment replaced by `instead`; an
 * unclosed one runs to the end.
 */
export function withoutCssComments(css: string, instead: string): string {
  let text = ""
  let index = 0
  while (index < css.length) {
    if (css.startsWith("/*", index)) {
      const close = css.indexOf("*/", index + 2)
      index = close === -1 ? css.length : close + 2
      text += instead
    } else {
      text += css[index]
      index++
    }
  }
  return text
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

/**
 * The text with each escape of CSS replaced by the character it writes where
 * that character can be part of a name, and by U+FFFD, which can too, where it
 * cannot. An escape is part of a name or of a value and never ends one, so the
 * `:` that `\3a ` writes does not end the name of a property, nor does the
 * whitespace that `\20 ` writes, and a `;`, a `{`, a `}`, or a `/` that an
 * escape writes ends and starts nothing (`white-space\3a pre: pre` declares
 * no `white-space`).
 */
export function decodeCssEscapes(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    if (text[index] !== "\\") {
      decoded += text[index]
      index++
      continue
    }
    const [character, end] = readCssEscape(text, index)
    decoded +=
      character === "\\" || isCharacterOfCssName(character) ? character : "�"
    index = end
  }
  return decoded
}

/** Whether the character is a hexadecimal digit. */
export function isHexDigit(character: string): boolean {
  return character !== "" && "0123456789abcdefABCDEF".includes(character)
}

/** Whether the character is whitespace in CSS, a line break included. */
function isWhitespaceOfCss(character: string): boolean {
  return character !== "" && " \t\n\r\f".includes(character)
}
