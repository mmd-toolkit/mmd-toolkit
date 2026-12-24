---
"prettier-plugin-mmd": minor
---

Print the spaces around a closed directive that ends a line in one form also
where the directive holds a `;` or a line break, or ends the line of a `kanban`
column with a shape: `title T  %%{init: {a;b}}%%  ` becomes
`title T %%{init: {a;b}}%%`. Since 0.6.0 such a line had been left as written
because the `;`, the line break, or the spaces were taken for a part of the
text. The line of a `kanban` column without a shape stays, since the spaces
belong to its id.
