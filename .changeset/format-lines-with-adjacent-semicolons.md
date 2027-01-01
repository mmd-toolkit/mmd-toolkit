---
"prettier-plugin-mmd": minor
---

Format the inside of statements, and the gaps between them, on a line that was
printed as written for two adjacent `;`: `A   -->   B :   style:#x;  ;` in a
state diagram is now printed `A --> B : style:#x;  ;`. The earlier rule kept the
whole line, since removing or moving a `;` there changes which one mermaid.js
ignores, so uneven spacing stayed on it. The new rule leaves every `;` and line
break where it is and spaces only the rest, and keeps the whitespace that is
part of a value, such as that of a style.
