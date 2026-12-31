---
"prettier-plugin-mmd": minor
---

Print the values `BT` and `RL` of a `direction` statement of a requirement or a
state diagram, and `TB` of a requirement diagram, in upper case: `direction bt`
becomes `direction BT`. `prettier-plugin-mmd@0.6.0` began to print keywords in
the case of the documentation but left these as written, since the examples were
counted for each diagram type on its own, so one diagram could hold `LR` beside
`bt`. The examples of all diagram types are now counted together, and a value
whose case changes the figure, such as `bt` in a class diagram, still stays.
