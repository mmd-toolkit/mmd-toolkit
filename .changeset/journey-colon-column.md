---
"prettier-plugin-mmd": minor
---

Line up the colons of the tasks of a `journey` section where a name has padding
before its colon, as those of a `gantt` section: `Make tea        : 5: Me` over
`Do work          : 1: Me` becomes `Make tea : 5: Me` over `Do work  : 1: Me`.
Since 0.9.0 such a section stayed as written so that a column of colons stayed,
but padding that lined nothing up and columns that were broken stayed with it.
Now the colons stand one space after the longest name, and in a section without
padding they still touch the names.
