---
"prettier-plugin-mmd": patch
---

Print a `%%` with only spaces after it, on a line that the formatter breaks at a
U+2028 or a U+2029, as `%%` in one pass: in a `mindmap`, `a[x]`, a U+2028, and
`%% ` are printed as `a[x]` and `%%` at once, not only when formatted again.
