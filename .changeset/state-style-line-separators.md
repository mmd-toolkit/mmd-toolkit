---
"prettier-plugin-mmd": patch
---

Print a U+2028 or U+2029 between the parts of a `state` diagram `style`
statement as whitespace: `style A fill:`, U+2029, and `#f00` is printed
`style A fill: #f00`. One between two words of a value, or inside a string,
stays as written.
