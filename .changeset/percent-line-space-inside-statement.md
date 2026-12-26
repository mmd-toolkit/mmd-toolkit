---
"prettier-plugin-mmd": patch
---

Keep the space of a line of `%%` and a space in more places where mermaid.js
would read the printed `%%` as a part of the diagram, in `timeline`, `journey`,
`gantt`, `sequence`, `class`, `state`, `requirement`, `quadrant`, `xychart`,
`usecase`, `pie`, `gitGraph`, `treemap`, `railroad`, and Venn diagrams: for the
lines `accTitle:`, `%% `, and `Sales` of a sequence diagram, 0.11.0 printed `%%`
without the space, which mermaid.js rejects.
