---
"prettier-plugin-mmd": minor
---

Print the value of a `direction` statement of a requirement or a state diagram
in upper case: `direction tb` becomes `direction TB`.
`prettier-plugin-mmd@0.6.0` began to print keywords in the case of the
documentation but left these as written, since each diagram type was counted on
its own, so one diagram could hold `LR` beside `bt`; they are now counted across
all diagram types, and a value whose case changes the figure, such as `bt` in a
class diagram, still stays.
