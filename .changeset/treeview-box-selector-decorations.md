---
"prettier-plugin-mmd": minor
---

Print a `treeView` diagram that only decoration lines such as `─` make a box
diagram without those lines and with indentation. They had been kept so that the
text stayed a box diagram, which left a stray line in a tree that has no branch
to draw. They stay where removing them would change a name or a description.
