---
"prettier-plugin-mmd": patch
---

Print one space before a comment that follows a state's name on the line before
its `{` in a `stateDiagram`, and no space at the end of the line after `state`:
`state   X   %%   c` becomes `state X %%   c`.
