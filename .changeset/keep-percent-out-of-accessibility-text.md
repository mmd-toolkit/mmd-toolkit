---
"prettier-plugin-mmd": patch
---

Keep the space after `%%` on the line below an `accTitle:;` or `accDescr:;`
whose `;` mermaid.js ignores, in `sequenceDiagram`, `stateDiagram`, and
`xychart-beta`. Below `accDescr {style:#x} accTitle:;`, a line `%%` with a space
after it was printed without the space, and mermaid.js read `%%` as the
accessibility title.
