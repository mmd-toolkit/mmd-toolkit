---
"prettier-plugin-mmd": patch
---

Fix a style that starts with `:` after a `,` gaining another `:` each time it is
formatted: `classDef k fill:red,:b` was printed `classDef k fill: red,:  :b` and
is now printed `classDef k fill: red, : b`.
