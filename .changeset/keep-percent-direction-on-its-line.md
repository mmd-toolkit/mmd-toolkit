---
"prettier-plugin-mmd": patch
---

Fix `%% direction LR` after another statement on its line in ER, requirement,
and state diagrams, such as after the closing brace of a multi-line `accDescr`
block or of an empty attribute block, also where a line break beside a directive
splits it before `LR`: it stays on that line, and an empty block before it stays
over two lines, instead of moving to a line of its own, where it is a comment,
so that the direction was lost or mermaid.js rejected the diagram.
