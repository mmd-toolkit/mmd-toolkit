---
"prettier-plugin-mmd": minor
---

Space the commas of a color function whose name is written in capitals in a
`rect` and in a Venn `style`: `rect RGB(1,2,3)` becomes `rect RGB(1, 2, 3)`.
Since 0.9.0 only a name in lower case was spaced, to change only a form that
every browser reads, so such a color stayed packed, although CSS reads it the
same whatever the case of its name. Its commas are now spaced too, and the name
stays as written.
