---
"prettier-plugin-mmd": minor
---

Leave out the whitespace at the end of more lines: after a comment, a title that
holds a directive, a `---` line of the frontmatter, a directive that is not
closed, a `%%{ … }%%` that is no directive, the last `;` of a style, and the
text of an `ishikawa` node or a `treeView` description. It had been kept as a
part of what stands before it, so a formatted file still had lines that end with
spaces. It stays where mermaid.js reads the line otherwise without it, such as
after a `%%` alone.
