---
"prettier-plugin-mmd": patch
---

Drop a U+2028 or a U+2029 at the start of the line of an empty `stateDiagram`
body after a comment, as before a body with statements: after `state X %% c`, a
line of U+2028 and `{}` stayed as written, and is now printed `{}`.
