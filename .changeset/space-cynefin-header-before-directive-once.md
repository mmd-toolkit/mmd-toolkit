---
"prettier-plugin-mmd": patch
---

Format a `cynefin` header with a colon beside a directive in one pass:
`cynefin-beta%%{wrap:x: %%{wrap}%%complex "style:#x;"` becomes
`cynefin-beta %%{wrap:x %%{wrap}%% complex "style:#x;"` at once, where the first
format left out the space after `cynefin-beta`.
