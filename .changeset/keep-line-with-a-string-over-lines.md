---
"prettier-plugin-mmd": patch
---

Keep two statements of a `quadrantChart` or an `xychart` on one line where
splitting the line would change a label: `x-axis "style:#x";y-axis "a;` with
`b"` on the next line was printed on two lines, where mermaid.js then reads the
`;` as part of the label of the y axis.
