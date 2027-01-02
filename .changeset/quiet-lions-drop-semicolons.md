---
"prettier-plugin-mmd": minor
---

Drop the `;` that mermaid.js ignores at the end of a line of a `class`, `state`,
`packet`, or `radar` diagram: `mystyle --> B :#z;` of a `class` diagram is
printed `mystyle --> B : #z`. Such a `;` was kept so that no change on the line
could make mermaid.js ignore another one, which left a mark that does nothing
and an uneven `:` beside it. It now goes where the line is read the same without
it, and stays elsewhere, such as before a comment.
