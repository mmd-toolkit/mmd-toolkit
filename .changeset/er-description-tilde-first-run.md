---
"prettier-plugin-mmd": patch
---

Fix an `erDiagram` that changed again on a second formatting where an `accDescr`
block that holds a directive and a `~` follows an attribute block on its line.
After `A { List~int~ a }`, `accDescr%%{x}%%` with `{ x~ }` on the next line is
now printed `accDescr %%{x}%%: x~` the first time.
