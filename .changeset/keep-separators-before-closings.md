---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or a U+2029 after `style` or `classDef`, in a diagram with a `#`,
before a directive, a `;`, a statement, or a value, so that mermaid.js does not
ignore a `;`: `participant style;`, U+2028, and `participant B;`, U+2028, and
`A->>B::#x;` printed the message `:#x;` as `:#x`, and now keeps both U+2028.
