---
"prettier-plugin-mmd": minor
---

Print a `treeView` annotation of a later line on its node's line: `root` with
`:::c` on the next line becomes `root :::c`. The earlier rule kept the line,
aligned with its node, to keep the lines as written, so one node was spread over
two lines that read as two entries; the annotation stays on its own line only
where a comment, a directive, or a description stands before it, or where moving
it would change which `;` mermaid.js ignores, and later annotations join it
there.
