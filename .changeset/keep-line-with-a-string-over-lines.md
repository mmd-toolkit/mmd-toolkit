---
"prettier-plugin-mmd": patch
---

Keep a line of a `quadrantChart` or an `xychart` as written where splitting it
would change a label: `x-axis "style:#x";y-axis "a;` with `b"` on the next line
was printed as two statements on two lines, where mermaid.js then reads the `;`
as part of the label of the y axis.
