---
"prettier-plugin-mmd": minor
---

Leave out U+2028 and U+2029 beside the commas of the styles of a `classDef`
statement in a `block` diagram: `classDef c fill:red,`, U+2029, `stroke:blue`
becomes `classDef c fill: red, stroke: blue`. Since 0.6.0, which began to space
the styles, such styles were kept as written, because a space in place of such a
character inside a style can change the drawing, which left invisible characters
beside commas, where mermaid.js drops them; they are now left out there, and are
still kept inside a style, as in `fill:`, U+2029, `red`.
