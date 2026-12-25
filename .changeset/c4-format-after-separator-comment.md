---
"prettier-plugin-mmd": patch
---

Format a `C4` diagram in one pass where a U+2028 or U+2029 separates a comment
from a boundary's `{` or from an `accDescr { }` block with a text, such as `{`,
U+2028, and `%% c`, unless the line holds `;;` or a `;` right after that `}`.
