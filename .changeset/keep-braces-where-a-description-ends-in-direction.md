---
"prettier-plugin-mmd": patch
---

Fix a description that was lost when formatting turned it into a direction:
`accDescr { x direction }` before a line that starts with a direction such as
`LR` now keeps its braces, instead of being printed as `accDescr: x direction`.
