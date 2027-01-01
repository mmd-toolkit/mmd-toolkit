---
"prettier-plugin-mmd": patch
---

Keep the direction of an `erDiagram` whose direction line has a U+2028 or a
U+2029 between `direction` and its value: a later `%% direction` comment was
moved to a line of its own, which changed the direction drawn.
