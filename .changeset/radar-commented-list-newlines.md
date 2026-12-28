---
"prettier-plugin-mmd": minor
---

Join the line breaks of a `radar` curve that has comments or directives, except
those beside a comment, before a line that starts with a directive, and after a
directive on a line of its own: `4,`, `5,`, `%% c`, and `6` on lines of their
own are printed `4, 5,`, `%% c`, and `6`. 0.3.0 began to keep every line break
of such a curve, so that a comment would not leave it partly joined, which also
kept on separate lines the entries that no comment stands beside. The breaks
that a comment or a directive needs still stay, and the rest of the curve reads
like a curve without them.
