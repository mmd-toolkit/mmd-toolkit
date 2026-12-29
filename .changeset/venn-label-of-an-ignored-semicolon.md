---
"prettier-plugin-mmd": patch
---

Fix a `venn` label that holds only a `;` that mermaid.js ignores, such as
`set "style:#x"[ ; ]`, which was printed as `set "style:#x"[;]`, a text that
mermaid.js rejects.
