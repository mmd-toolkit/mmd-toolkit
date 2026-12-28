---
"prettier-plugin-mmd": minor
---

Print a quoted label of an `architecture` group or service that holds a
directive without its quotes: `["x%%{init: {}}%%y"]` becomes
`[x%%{init: {}}%%y]`. 0.9.0 began to drop the quotes of a label and kept them
around a directive, so such a label kept quotes that other labels with the same
text lose. They now go as for other labels, and stay where the label would be
read differently without them.
