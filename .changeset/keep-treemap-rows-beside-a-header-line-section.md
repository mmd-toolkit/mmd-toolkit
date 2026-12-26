---
"prettier-plugin-mmd": patch
---

Fix a `treemap` diagram where formatting changed which rows are children of a
section with a `;` in its name on the header line: `treemap-beta "A;"`, a line
break, and `"B": 1` is now printed with `"A;"` on a line of its own, and `B`
stays beside it.
