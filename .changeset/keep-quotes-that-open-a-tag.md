---
"prettier-plugin-mmd": patch
---

Keep the single quotes of a string, or add no quotes to a text, where mermaid.js
would read the added double quote as part of an HTML attribute and draw the
diagram differently: after `title <a` in a pie chart with the labels `'x=' : 1`
and `'c>' : 2`, the first keeps its single quotes and the second is printed
`"c>": 2`.
