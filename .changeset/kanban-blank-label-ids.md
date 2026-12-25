---
"prettier-plugin-mmd": patch
---

Keep a `kanban` label of only spaces and tabs as written where no id stands
before it: `[   ]` was printed `[ ]`, which could give two columns the same id
and draw their cards more than once.
