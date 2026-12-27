---
"prettier-plugin-mmd": patch
---

Keep the comment lines between an ER `style` or `classDef` statement and its `;`
on a later line, and the directives beside them, which were removed with the
`;`: `style A fill:red `, `%% c`, and `;` on three lines are printed as
`style A fill: red` and `%% c`.
