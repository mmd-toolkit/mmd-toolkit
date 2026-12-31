---
"prettier-plugin-mmd": minor
---

Print a `treeView` annotation of a later line on its node's line: `root` with
`:::c` on the next line becomes `root :::c`. The earlier rule kept the line,
aligned with its node, to keep the lines as written, so one node was spread over
two lines that read as two entries. The annotation now stays on its own line
only after a comment or a directive, or where the joined line would be read
otherwise.
