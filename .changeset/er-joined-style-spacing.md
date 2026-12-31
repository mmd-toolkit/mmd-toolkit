---
"prettier-plugin-mmd": minor
---

Print `style A border:1px  solid` as `style A border: 1px solid` in an
`erDiagram` where a U+2028 or U+2029 and a comment line after the style make it
run on into the next line; the character stays where it is.
