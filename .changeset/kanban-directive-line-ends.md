---
"prettier-plugin-mmd": minor
---

Print the spaces around the directives at the end of a `kanban` line the same on
a column with a shape as on a card: `A[x]  %%{init: {}}%%  ` becomes
`A[x] %%{init: {}}%%`. Such a line stayed as written because those spaces belong
to the id of a column without a shape, but the id of a column with a shape does
not hold them, so one line came out in several forms. Now only the line of a
column or a card without a shape stays, and a no-break space before such a
directive is printed as a space.
