---
"prettier-plugin-mmd": patch
---

Remove the colon of a `radar` or `cynefin` header that only comment lines follow
after an unclosed `%%{`: `radar-beta:%%{x y` followed by `%% c` now prints as
`radar-beta%%{x y`.
