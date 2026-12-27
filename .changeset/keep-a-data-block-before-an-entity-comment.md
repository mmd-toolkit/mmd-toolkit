---
"prettier-plugin-mmd": patch
---

Fix formatting changing what a `sequence` diagram draws, as for
`participant A@{`, `style} as x:#59;`, where 0.11.0 moved the `}` to a line of
its own and the participant `x:` was then drawn as `x:;`. Such a data block is
now kept as written.
