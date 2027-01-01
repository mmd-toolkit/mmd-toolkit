---
"prettier-plugin-mmd": minor
---

Print the statements of a line that holds a statement starting with `%%` on
lines of their own in `flowchart` and `swimlane` diagrams: `A;;B;%%x` becomes
`A` and `B;%%x`. Such a line was kept as written, since `%%x` on a line of its
own would be a comment, so none of its statements was formatted. Now `%%x` stays
on the line of the text before it, as in `B;%%x`, and the statements before that
are printed one per line.
