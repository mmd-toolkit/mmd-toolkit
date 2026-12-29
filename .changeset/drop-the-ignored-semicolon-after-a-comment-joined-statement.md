---
"prettier-plugin-mmd": minor
---

Drop a `;` that Mermaid ignores at the end of a line after a statement that a
comment line continues, in `flowchart`, `swimlane-beta`, `classDiagram`,
`stateDiagram-v2`, `erDiagram`, `block`, and `quadrantChart`: after such a
comment line, `style fill:#f00;` becomes `style fill:#f00`. That line was
printed as written, so a `;` that does nothing stayed there and nowhere else.
Now it goes, and a `;` that ends a character entity stays.
