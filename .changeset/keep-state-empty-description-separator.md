---
"prettier-plugin-mmd": patch
---

Fix a state diagram line that formatting turned into a direction: in
`A : x; accDescr {`, U+2028 or U+2029, and `} direction LR`, the character is
now kept inside the empty block.
