---
"prettier-plugin-mmd": minor
---

Format the diagram after a frontmatter that opens an HTML tag, such as
`title: <a`, where no `=` stands from that `<` on: `A-->B` becomes `A --> B`.
Since 0.9.0 the formatter left every such diagram as written, because mermaid.js
can read a text with an open tag in another way once it is formatted, so a stray
`<` in a title turned formatting off. Only a tag with a `=` after it is read in
another way, and such a diagram is still left as written.
