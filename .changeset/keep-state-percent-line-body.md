---
"prettier-plugin-mmd": patch
---

Keep the lines inside a composite state as written where a `%` word stands
before its `{` and a line holds a `%` word with text after it, such as
`%y A : p  q` under `%x state X {`: 10.9.8 and 11.7.0 drew the formatted text
differently.
