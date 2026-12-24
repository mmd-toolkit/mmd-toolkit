---
"prettier-plugin-mmd": patch
---

Drop the spaces at the end of the text of a `state` diagram note over lines and
on the blank lines around it: a last line `confirmed  ` before `end note` is
printed as `confirmed`. Earlier versions changed only the indentation of such a
note, so that the text that mermaid.js reads stayed as written, which left
spaces at the ends of lines that nothing shows. mermaid.js trims that text, so
only those spaces are dropped, and the spaces at the end of an earlier line,
such as a Markdown line break, stay.
