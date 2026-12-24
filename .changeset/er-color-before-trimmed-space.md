---
"prettier-plugin-mmd": minor
---

Print a color of a style in an `erDiagram` in lower case also where a no-break
space or another wide space stands between it and a `,` or the end of the style,
or a U+2028 or U+2029 between it and a `,`: `style A fill:#F00` followed by a
no-break space becomes `style A fill: #f00` followed by that space. 0.9.0, which
began to print colors in lower case, kept such a color as written, taking the
character as a part of the color's word, but mermaid.js leaves the character out
and draws the color, so equal colors were printed in two ways. Every color that
mermaid.js draws is now in lower case there, and one with more text after the
character stays as written.
