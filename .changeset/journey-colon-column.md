---
"prettier-plugin-mmd": minor
---

Line up the colons of the tasks of a `journey` section where a name has padding
before its colon, as in a `gantt` section: `Make tea        : 5: Me` over
`Do work          : 1: Me` becomes `Make tea : 5: Me` over `Do work  : 1: Me`.
Since 0.9.0 such a section stayed as written to keep a column of colons, but
broken columns stayed too. In a section without padding the colons still touch
the names.
