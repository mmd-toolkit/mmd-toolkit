---
"prettier-plugin-mmd": patch
---

Format a `cynefin` or `radar` header whose `:` a comment starting with `%%{`
follows in one pass: `cynefin-beta%%{x}%%:%%{%%{y}%%z` is printed
`cynefin-beta %%{x}%% %%{%%{y}%%z`.
