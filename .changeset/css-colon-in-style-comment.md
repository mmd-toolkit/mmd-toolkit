---
"prettier-plugin-mmd": patch
---

Fix a colon inside a `/* … */` comment in a style being taken as the colon of
its key. `classDef k /*a:b*/fill:red` is now printed
`classDef k /*a:b*/fill: red`; it was printed `classDef k /*a: b*/fill:red`.
