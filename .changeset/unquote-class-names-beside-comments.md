---
"prettier-plugin-mmd": minor
---

Print a class name in a class diagram without backquotes also on a line with a
comment or a directive: ``class `A` %%{init: {}}%%`` becomes
`class A %%{init: {}}%%`. The earlier rule kept them there as a precaution,
though mermaid.js reads the name the same, so one diagram held both spellings.
Backquotes still stay where removing them would change the name, and on a line
with a `;`.
