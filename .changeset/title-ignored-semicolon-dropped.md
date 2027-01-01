---
"prettier-plugin-mmd": minor
---

Leave out the `;` that mermaid.js ignores at the end of a `title`, `accTitle:`,
or `accDescr:` line: `accTitle: style:#x;` is now printed `accTitle: style:#x`.
The formatter kept it so that the line was read as written, but it is never
drawn and looks like a part of the title. It still stays in forms such as
`accTitle: style:#x;;`, where removing it would change how the line is read.
