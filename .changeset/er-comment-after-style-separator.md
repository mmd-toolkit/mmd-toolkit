---
"prettier-plugin-mmd": patch
---

Print the comment that follows a U+2028 or U+2029 after an ER `classDef` or
`style` statement on a line of its own where the text ends there, as in
`style A fill:#F00`, U+2028, `%% c`, which becomes `style A fill: #f00` and
`%% c`.
