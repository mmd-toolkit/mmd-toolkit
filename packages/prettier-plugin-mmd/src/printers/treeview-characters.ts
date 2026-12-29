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
