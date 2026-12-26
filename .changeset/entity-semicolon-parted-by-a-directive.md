---
"prettier-plugin-mmd": patch
---

Keep the `;` of an entity that a directive parts from its name on a
`sequenceDiagram` line with `style:#`, where a statement follows it:
`loop style:#x%%{a}%%;;A->>B:hi;` is now printed
`loop style:#x%%{a}%%;;A ->> B: hi;` instead of losing the `;` of `#x;`.
