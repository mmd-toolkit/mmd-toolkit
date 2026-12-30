import type { Range } from "@mmd-toolkit/ast"

/**
 * Where HTML's tokenizer stands: in the text between tags, or in a tag, by what
 * a character means there.
 */
type State =
  | "text"
  | "tag name"
  | "before name"
  | "name"
  | "after name"
  | "before value"
  | "unquoted value"

/**
 * The elements whose content HTML reads as text up to their end tag.
 * `plaintext` has none, and takes the rest.
 */
const TEXT_ELEMENTS: ReadonlySet<string> = new Set([
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "script",
  "style",
  "textarea",
  "title",
  "xmp",
])

/**
 * The quoted attribute values of the HTML tags in the characters, without their
 * quotes, as ranges of the indices of the characters. The tags are read as
 * HTML's tokenizer reads them: a quote starts a value only after the `=` of an
 * attribute, and not in a name, in an unquoted value, in a comment, or in the
 * content of an element that holds only text.
 */
export function findAttributeValues(
  characters: readonly string[],
): readonly Range[] {
  const values: Range[] = []
  let state: State = "text"
  // The name of the start tag that is being read, in lower case.
  let startTag = ""
  for (let index = 0; index < characters.length; index++) {
    const character = characters[index]
    if (state === "text") {
      if (character !== "<") continue
      const commentEnd = findCommentEnd(characters, index)
      if (commentEnd !== undefined) {
        index = commentEnd - 1
        continue
      }
      // An end tag has attributes too, which HTML reads and drops.
      const isEndTag = characters[index + 1] === "/"
      const name = index + (isEndTag ? 2 : 1)
      if (isAsciiLetter(characters[name])) {
        state = "tag name"
        startTag = isEndTag ? "" : readTagName(characters, name)
        index = name
      }
    } else if (character === ">") {
      state = "text"
      if (TEXT_ELEMENTS.has(startTag)) {
        index = findEndTag(characters, index + 1, startTag) - 1
      }
    } else if (state === "before value") {
      if (isHtmlSpace(character)) continue
      if (character !== '"' && character !== "'") {
        state = "unquoted value"
        continue
      }
      let close = index + 1
      while (close < characters.length && characters[close] !== character) {
        close++
      }
      values.push([index + 1, close])
      index = close
      state = "before name"
    } else if (isHtmlSpace(character)) {
      state =
        state === "name" || state === "after name"
          ? "after name"
          : "before name"
    } else if (state === "unquoted value") {
      continue
    } else if (character === "/") {
      state = "before name"
    } else if (
      character === "=" &&
      (state === "name" || state === "after name")
    ) {
      state = "before value"
    } else if (state !== "tag name") {
      state = "name"
    }
  }
  return values
}

/** The name of the tag that starts at `start`, in lower case. */
function readTagName(characters: readonly string[], start: number): string {
  let end = start
  while (end < characters.length && !endsTagName(characters[end])) end++
  return characters.slice(start, end).join("").toLowerCase()
}

/** Whether `character` ends the name of a tag. */
function endsTagName(character: string): boolean {
  return isHtmlSpace(character) || character === "/" || character === ">"
}

/**
 * The index of the end tag of the element `name` at or after `start`, or the
 * number of the characters without one.
 */
function findEndTag(
  characters: readonly string[],
  start: number,
  name: string,
): number {
  if (name === "plaintext") return characters.length
  for (let index = start; index < characters.length; index++) {
    if (
      characters[index] === "<" &&
      characters[index + 1] === "/" &&
      readTagName(characters, index + 2) === name &&
      index + 2 + name.length < characters.length
    ) {
      return index
    }
  }
  return characters.length
}

/**
 * The index after the HTML comment that starts with the `<` at `index`, if one
 * does: `<!--` ends at `-->` or `--!>`, and also as `<!-->` and `<!--->`; any
 * other `<!`, `<?`, and `</` before anything but an ASCII letter end at `>`.
 */
function findCommentEnd(
  characters: readonly string[],
  index: number,
): number | undefined {
  const mark = characters[index + 1]
  const isComment =
    mark === "!" ||
    mark === "?" ||
    (mark === "/" && !isAsciiLetter(characters[index + 2]))
  if (!isComment) return undefined
  const dashed =
    mark === "!" &&
    characters[index + 2] === "-" &&
    characters[index + 3] === "-"
  for (let end = index + 2; end < characters.length; end++) {
    if (
      characters[end] === ">" &&
      (!dashed || endsDashedComment(characters, index, end))
    ) {
      return end + 1
    }
  }
  return characters.length
}

/** Whether the `>` at `end` ends the comment that starts with `<!--` at `start`. */
function endsDashedComment(
  characters: readonly string[],
  start: number,
  end: number,
): boolean {
  if (characters[end - 1] === "-") return characters[end - 2] === "-"
  // The dashes of `--!>` are not those of the `<!--`.
  return (
    characters[end - 1] === "!" &&
    end - 3 >= start + 4 &&
    characters[end - 2] === "-" &&
    characters[end - 3] === "-"
  )
}

/** Whether HTML reads `character` as whitespace. */
export function isHtmlSpace(character: string): boolean {
  return [" ", "\t", "\n", "\r", "\f"].includes(character)
}

/** Whether there is a character and it is an ASCII letter. */
function isAsciiLetter(character: string | undefined): boolean {
  return (
    character !== undefined &&
    ((character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z"))
  )
}
