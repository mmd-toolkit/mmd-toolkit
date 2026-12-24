---
"prettier-plugin-mmd": minor
---

Indent the nodes of an `ishikawa` diagram by depth wherever every version of
mermaid.js draws the same: `A` and `B` written below `R` at the first column
move one level below it. Such nodes had kept their written indentation, since
11.13.0 reads some of them at another level, which also left diagrams flat that
it reads the same. The indentation now stays only where that version would draw
another diagram.
