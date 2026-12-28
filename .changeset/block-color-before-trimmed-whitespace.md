---
"prettier-plugin-mmd": minor
---

Print a color of a `block` style or class definition in lower case where only
whitespace that mermaid.js takes off stands between it and a `,` or the end of
the style: in a `style` statement, `fill:#F00`, U+2028, and `,stroke:#ABC`
become `fill:#f00`, U+2028, and `,stroke:#abc`. Such a color was printed as
written because the character looked like a part of its text, which left one
color in capitals beside others in lower case although mermaid.js 11 and later
read it without the character. It is now printed as in `er` diagrams, and a
color that such a character and a `;` follow still stays as written.
