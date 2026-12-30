/** Structural box glyphs, excluding any whitespace around them. */
export const treeviewBoxCharacters = "─━│┃└┗├┣"

/** Glyphs that start a branch, as opposed to a guide or decoration. */
export const treeviewBranchCharacters = "└┗├┣"

/** The metadata-shaped exclusions of diagrams/treeview.md, Scope and mode. */
export function isMetadataLine(text: string): boolean {
  if (text.startsWith("title ") || text.startsWith("title\t")) return true
  for (const keyword of ["accTitle", "accDescr"]) {
    if (!text.startsWith(keyword)) continue
    let position = keyword.length
    while (text[position] === " " || text[position] === "\t") position++
    if (
      text[position] === ":" ||
      (keyword === "accDescr" && text[position] === "{")
    )
      return true
  }
  return false
}

/**
 * Whether the characters of a line, read without comments and directives, can
 * decide how a treeView is read: the line is not blank, no title or
 * accessibility line, and holds more than vertical guides
 * (diagrams/treeview.md, Scope and mode).
 */
export function isCandidateLine(text: string): boolean {
  const trimmed = text.trimStart()
  return (
    !trimmed.startsWith("%%") &&
    !isMetadataLine(trimmed) &&
    [...trimmed].some(
      (character) =>
        character.trim() !== "" && character !== "│" && character !== "┃",
    )
  )
}

/** Whether a line makes mermaid.js read the lines of a treeView as box lines. */
export function isBoxLine(text: string): boolean {
  return (
    isCandidateLine(text) &&
    [...text].some((character) => treeviewBoxCharacters.includes(character))
  )
}
