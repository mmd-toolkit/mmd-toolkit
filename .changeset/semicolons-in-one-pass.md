---
"prettier-plugin-mmd": patch
---

Fix output that a second formatting changed, around a `;` or a U+2028 line
separator in `flowchart`, `erDiagram`, `agentflow`, `classDiagram`,
`stateDiagram`, `block`, and `sequenceDiagram`: for example,
`A->>B: #35;; end; end` closing two loops is now printed as `A ->> B: #35;;` and
two `end` lines at once.
