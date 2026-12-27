---
"prettier-plugin-mmd": patch
---

Format in one pass the `C4` line after a comment that a U+2028 or U+2029
separates from a boundary's `{` or from an `accDescr { }` block with a text,
unless the comment's line holds `;;` or a `;` right after that `}`: after `{`,
U+2028, and `%% c`, `System(a,"A")` becomes `System(a, "A")` at once.
