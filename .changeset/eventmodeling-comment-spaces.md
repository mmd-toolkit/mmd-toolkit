---
"prettier-plugin-mmd": minor
---

Print a comment between two parts of an `eventmodeling` statement with one space
on each side, and against a dot, a backquote, or a square bracket that it stands
beside: `` `/*a*/json/*b*/`/*c*/{x} `` becomes
`` `/*a*/ json /*b*/` /*c*/ {x} ``, and `/*d*/rf 71` at the start of a line
becomes `/*d*/ rf 71`. Earlier releases kept the space after such a comment, and
the comments of a type tag, as written, so the same comment was printed in two
ways. Now it has one form, except where a space would change what mermaid.js
reads, such as before a segment named `title`.
