---
"prettier-plugin-mmd": patch
---

Remove the colon of a `radar` header that stands on the line after a hidden
`%%{!…}%%` form: `radar-beta %%{!x}%%` followed by `:axis North` now prints no
`:`, as after a directive.
