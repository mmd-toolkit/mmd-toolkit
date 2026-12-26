---
"prettier-plugin-mmd": patch
---

Fix an error on formatting, or on formatting twice, a `usecase-beta` stereotype
where a directive stands before the `>>` on the line after a comment line that
follows U+2028 or U+2029: in `<<x`, U+2028, `%% c`, a line break, and
` %%{x}%%>>`, the space before the directive now stays.
