---
"prettier-plugin-mmd": patch
---

Keep the single quotes of a string, or add no quotes to a text, where mermaid.js
would read an added double quote as part of an HTML attribute and draw the
diagram differently: after `title <a` in a pie chart, the labels `'x=' : 1` and
`'c>' : 2` stay between single quotes.
