---
"prettier-plugin-mmd": patch
---

Format an `accDescr { }` block, or an ER attribute block, that a direction line
follows in one pass, also a `%% direction` line written over two lines:
`accDescr %%{x}%%`, a line break, `{a} %% direction`, a line break, and `TB` are
now printed as `accDescr%%{x}%%: a` and `%% direction TB` at once, instead of on
a second format.
