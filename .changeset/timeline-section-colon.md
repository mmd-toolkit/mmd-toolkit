---
"prettier-plugin-mmd": minor
---

Print a space before the colon after the period `section` of a `timeline`:
`section: a` becomes `section : a`. Version 0.9.0 began to keep this colon
touching because `section` is also a keyword, but with one space it is still
read as a period, which left it unlike every other colon. Now it is printed as
the others are, and the colon after `title`, which a space would change, stays
touching.
