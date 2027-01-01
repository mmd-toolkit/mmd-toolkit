---
"prettier-plugin-mmd": patch
---

Keep a line such as `%y A : p  q` under `%x state X {` as written in a state
diagram: it was split into `%y` and `A: p  q`, which 10.9.8 and 11.7.0 draw
differently.
