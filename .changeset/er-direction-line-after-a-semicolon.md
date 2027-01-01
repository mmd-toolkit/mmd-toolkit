---
"prettier-plugin-mmd": patch
---

Keep the line break after a `;` that follows a directive in an `erDiagram` or a
`requirementDiagram` where the joined line would be a `direction` line: in an
`erDiagram`, `A["style:#x"] accTitle %%{x}%%;`, `:`, and `direction LR` on three
lines were printed as `accTitle %%{x}%%;: direction LR`, which lost the title
and the entity and changed the direction, and are now printed with the break
after the `;`.
