---
"prettier-plugin-mmd": patch
---

Print an empty line after a line that ends with `title` or `title:` in
`sequenceDiagram`, `requirementDiagram`, and `venn-beta` where mermaid.js would
otherwise read the next line as a diagram title, and reject the diagram or show
the title. `A->>title:;` followed by `B->>A: x` is printed as `A ->> title:`, an
empty line, and `B ->> A: x`.
