---
"prettier-plugin-mmd": minor
---

Print the counts of a `railroad-abnf` repeat without zeros at their start and
without a lower bound of zero: `002*004` becomes `2*4`, and `0*"x"` becomes
`*"x"`.
