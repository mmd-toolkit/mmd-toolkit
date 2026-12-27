---
"prettier-plugin-mmd": patch
---

Format an `accDescr { }` block, or an ER attribute block, that a direction line
follows in one pass, also a `%% direction` line written over two lines:
`accDescr %%{x}%%`, a line break, and `{a} direction TB` are now printed as
`accDescr %%{x}%%: a` and `direction TB` at once, instead of on a second format.
