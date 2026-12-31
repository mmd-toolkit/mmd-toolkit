---
"prettier-plugin-mmd": minor
---

Drop a U+2028 or U+2029 together with the `;` of an `erDiagram` `classDef`, or
of a `style` of entities without attributes, also where other whitespace stands
between them: `style A fill:red`, U+2028, a no-break space, `;`, and `%% c` on
the next line print `style A fill: red` and the comment.
