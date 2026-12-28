---
"prettier-plugin-mmd": minor
---

Print the spaces inside the braces of a one-line `accDescr { ... }` block also
where its text holds a `;`: `accDescr {a;b} %% c` becomes
`accDescr { a;b } %% c`. Since 0.5.0 a line with any `;` got no space there,
because mermaid.js can read the whole line by its `;`, but a `;` that is only a
character of the text is read the same with the spaces. A line with another `;`,
such as `accDescr {a;b} %% c;`, still gets none.
