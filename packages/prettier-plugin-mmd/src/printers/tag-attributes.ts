/**
 * Where a `"` that the printer adds can change what a diagram draws:
 * mermaid.js rewrites a `="…"` between a `<` and a `>` to `='…'`, also across
 * statements (docs/compatibility.md, Strings between `"`). `tag` is the offset
 * of the first `<`, and `keptAfter` that of the first `="` after it; each is the
 * length of the text where there is none.
 */
export function tagAttributeBounds(text: string): {
  readonly tag: number
  readonly keptAfter: number
} {
  const tag = text.indexOf("<")
  const attribute = tag < 0 ? -1 : text.indexOf('="', tag)
  return {
    tag: tag < 0 ? text.length : tag,
    keptAfter: attribute < 0 ? text.length : attribute,
  }
}
