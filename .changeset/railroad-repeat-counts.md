---
"prettier-plugin-mmd": minor
---

Print the counts of a `railroad-abnf` repeat without zeros at their start and
without a lower bound of zero: `002*004` becomes `2*4`, and `0*"x"` becomes
`*"x"`. The counts were printed as written, which left one number of repeats
looking different from rule to rule. They are now printed as the examples of
mermaid.js write them, and a lower bound of zero that a directive or a `;`
separates from its `*` still stays.
