---
"prettier-plugin-mmd": minor
---

Print a line of only `%%` after a U+2028 beside a brace of a `C4` diagram on a
line of its own, as a `%% c` line is: `accDescr { d }`, U+2028, and `%%` are
printed as `accDescr: d` and `%%` on two lines. Until now it stayed on the line
of the brace, since a line of only `%%` was rejected, and so the block kept its
braces. Such a line is accepted now, while one that starts with `%%{` is still
rejected and stays as written.
