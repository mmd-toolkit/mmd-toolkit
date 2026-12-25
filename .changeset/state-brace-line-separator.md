---
"prettier-plugin-mmd": patch
---

Fix a `state` composite whose `{` stands on its own line after U+2028 or U+2029,
which left the first statement of the body after the `{` and changed again on a
second formatting: `state X`, then a line of U+2028 and `{ A`, is now printed
`state X {` with `A` on the next line. A composite that stayed as written, as
`state X`, then a line of U+2028 and `{ A }`, is now formatted the same way.
