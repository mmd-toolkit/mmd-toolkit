---
"prettier-plugin-mmd": patch
---

Fix a line of `%%` and a space inside a statement, as between `accTitle:` and
its text on the next line, or after a timeline line that is `title` or
`section`, which lost its space, so that mermaid.js read the `%%` as text. The
space stays there again, as before 0.11.0.
