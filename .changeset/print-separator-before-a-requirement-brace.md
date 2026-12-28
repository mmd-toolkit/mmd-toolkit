---
"prettier-plugin-mmd": minor
---

Print a line or paragraph separator (U+2028, U+2029) before the `{` of a
`requirement` or `element` body as a space: `requirement r`, U+2028, and `{`
becomes `requirement r {`. 0.11.0 kept it before every `{`, because a space
before the `{` of an `accDescr` block can change the drawing, which left an
invisible character before a body where a space reads the same. It is still kept
before such a block, as in `accDescr`, U+2028, and `{ direction RL }`.
