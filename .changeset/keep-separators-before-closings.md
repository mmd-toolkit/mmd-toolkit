---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or a U+2029 where leaving it out made mermaid.js ignore a `;`, as
before a directive or a `;`: `participant style;`, a space, U+2028, and
`%%{init: {}}%% A->>B::#x;` printed the message `:#x;` as `:`, and now keeps the
U+2028.
