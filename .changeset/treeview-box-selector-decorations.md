---
"prettier-plugin-mmd": minor
---

Print a `treeView` diagram that only decoration lines such as `─` make a box
diagram without them and with indentation: `R` followed by a line `─` is now
printed as `R` indented under the header. The formatter kept such a line so that
the text stayed a box diagram, which left a stray line in a tree that has no
branch to draw. The line now goes, since the indented text draws the same,
unless removing it would change a name or a description, or the text is kept as
written, as where a directive stands on the line.
