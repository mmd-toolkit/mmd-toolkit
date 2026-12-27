---
"prettier-plugin-mmd": patch
---

Drop the spaces after a `%%` in one formatting where it took two: on a line that
starts with a no-break space, and after a U+2028 or a U+2029 that is printed as
a line break. In a `mindmap`, `a[x]`, a U+2028, and `%% ` are now printed as
`a[x]` and `%%` at once.
