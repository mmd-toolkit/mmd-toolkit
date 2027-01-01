---
"prettier-plugin-mmd": minor
---

Format a sequence message or note up to its text where a comment line after a
U+2028 or a U+2029 stands inside the text: `A->>B:   x`, U+2028, `%% c`, and
`C->>D: y` become `A ->> B: x`, U+2028, `%% c`, and `C->>D: y`.
