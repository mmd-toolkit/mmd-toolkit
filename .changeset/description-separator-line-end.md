---
"prettier-plugin-mmd": patch
---

Drop the spaces and tabs at the end of a line of an `accDescr { … }` block that
holds a U+2028 or a U+2029 too, as on other lines: a line of `x`, a U+2028, `y`,
and two spaces is printed without the two spaces.
