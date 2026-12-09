---
"prettier-plugin-mmd": patch
---

Fix the label of a `packet` field written with a range of one position changing
when it is formatted a second time: `0-0: "a   b"` was printed `0: "a   b"` and
is now printed `0: "a b"`.
