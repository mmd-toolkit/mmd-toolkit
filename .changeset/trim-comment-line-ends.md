---
"prettier-plugin-mmd": minor
---

Leave out spaces and tabs in more places where they draw nothing: at the end of
a line after a comment, a `%%` alone, a frontmatter `---`, the last `;` of a
style, a class line, an unclosed directive, a `%%{ … }%%` that is no directive,
a title or accessibility line with a directive, or an `accDescr:` line in
`eventmodeling`, at the end of the lines in an `accDescr { … }` block (except in
`eventmodeling`), in a `treeView` description of only spaces, and after an
`ishikawa` node, which loses other whitespace too. Earlier versions kept them as
a part of what stands before them (since 0.3.0 in an `accDescr` block), so
formatted files had lines that end with spaces. They stay where mermaid.js reads
the line otherwise without them, such as after a `%%` alone in an ER diagram.
