---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or a U+2029 in more places where mermaid.js could ignore a `;`
without it: of `participant style;`, U+2028, `participant B;`, U+2028, and
`A->>B::#x;`, formatting left out both U+2028, and mermaid.js then read the
message `:#x;` as `:#x`.
