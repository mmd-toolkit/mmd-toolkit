---
"prettier-plugin-mmd": minor
---

Print a comment between two parts of an `eventmodeling` statement with one space
on each side, and against a dot, a backquote, or a square bracket that it stands
beside: `` `/*a*/json/*b*/`/*c*/{x} `` becomes
`` `/*a*/ json /*b*/` /*c*/ {x} ``. Earlier releases kept the space after such a
comment, and the comments of a type tag, as written, so that the same comment
printed in two ways; now it has one form, except beside a directive, where a
space would change which `;` mermaid.js reads, and before a segment named
`title`. Comments before a `{`, after data, and two in a row are spaced the same
way.
