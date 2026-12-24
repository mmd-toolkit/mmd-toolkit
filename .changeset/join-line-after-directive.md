---
"prettier-plugin-mmd": minor
---

Join the next line onto a directive that ends a line inside a statement:
`state D %%{init: {}}%%` with `{` on the next line becomes
`state D %%{init: {}}%% {`. Earlier versions kept that line break like one after
a `%%` comment, although a directive does not end its line.
