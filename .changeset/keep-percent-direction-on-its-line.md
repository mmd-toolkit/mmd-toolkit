---
"prettier-plugin-mmd": patch
---

Fix `%% direction LR` after another statement on its line in ER, requirement,
and state diagrams, such as after the closing brace of a multi-line `accDescr`
block or of an empty attribute block: it stays on that line instead of moving to
a line of its own, where it is a comment, so that the direction was lost or a
value on the next line was read as an entity or a state.
