---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs at the end of more lines: after a comment, a `---`
line of the frontmatter, the last `;` of a style, a directive that is not
closed, a `%%{ … }%%` that is no directive, and a title or accessibility line
with a directive in diagram types such as `pie`. An `ishikawa` node loses other
whitespace too, and a `treeView` description of only spaces goes. Earlier
versions kept them as a part of what stands before them, so formatted files had
lines that end with spaces. They stay where mermaid.js reads the line otherwise
without them, such as after a `%%` alone.
