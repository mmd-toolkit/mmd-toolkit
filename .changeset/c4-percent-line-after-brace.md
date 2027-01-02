---
"prettier-plugin-mmd": minor
---

Print a line of only `%%`, or one that starts with `%%{`, after a U+2028 in a
`C4` diagram on a line of its own wherever a `%% c` line gets one:
`accDescr { d }`, U+2028, and `%%`, which stayed on one line, are printed as
`accDescr: d` and `%%` on two lines.
