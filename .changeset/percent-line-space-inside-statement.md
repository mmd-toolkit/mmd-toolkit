---
"prettier-plugin-mmd": patch
---

Fix a line of `%%` and a space that lost its space where mermaid.js then reads
the `%%` as a part of the diagram, in `timeline`, `journey`, `gantt`,
`sequence`, `class`, `state`, `requirement`, `quadrant`, `xychart`, `usecase`,
`pie`, `gitGraph`, `treemap`, and `railroad` diagrams. For the lines
`accTitle:`, `%% `, and `Sales` of a sequence diagram, 0.11.0 printed `%%`
without the space, which mermaid.js rejects, and the space now stays.
