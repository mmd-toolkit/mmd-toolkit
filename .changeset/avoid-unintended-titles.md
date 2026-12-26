---
"prettier-plugin-mmd": patch
---

Keep formatting from making mermaid.js read a name or value `title` as a diagram
title in `sequenceDiagram`, `requirementDiagram`, and `venn-beta`:
`A->>title:hello` is printed as `A ->> title:hello`, and an empty line follows a
line that ends with the word, as in `A->>title:;`.
