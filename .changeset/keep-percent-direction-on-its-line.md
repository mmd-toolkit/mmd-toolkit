---
"prettier-plugin-mmd": patch
---

Fix `%% direction LR` after another statement on its line in ER, requirement,
and state diagrams, such as after the closing brace of a multi-line `accDescr`
block: it stays on that line instead of moving to a line of its own, where it is
a comment and the direction is lost.
