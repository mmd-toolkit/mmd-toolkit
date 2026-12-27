---
"prettier-plugin-mmd": minor
---

Print a line or paragraph separator (U+2028, U+2029) before the value of a
`direction` line, or in the body of a class `namespace`, as other whitespace is
printed there: `direction`, U+2028, and `rl` becomes `direction rl`. 0.11.0 kept
it on every line that holds a `direction` line, so that a space would not make
the text before it part of that line, which left an invisible character where a
space reads the same. The separator is now kept there only where `direction`
stands after it, as in `class A`, U+2028, and `direction LR`.
