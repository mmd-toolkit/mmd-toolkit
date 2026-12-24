---
"prettier-plugin-mmd": minor
---

End a `kanban` board and an `ishikawa` diagram with one line break also where
empty lines after the final comment stayed, as after a line of `%%`: `kanban`,
` S`, `%%`, and two empty lines now end right after `  %%`. Earlier versions
kept that gap as between two statements, where it can indent what follows; at
the end nothing follows, so the file ended with blank lines that draw nothing.
