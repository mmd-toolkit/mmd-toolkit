---
"prettier-plugin-mmd": patch
---

Remove the colon of a `radar` header that stands on the next line after a hidden
`%%{!…}%%` form: `radar-beta %%{!x}%%` followed by `:axis North` now prints the
colon away, as it does after a directive.
