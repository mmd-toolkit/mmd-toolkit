---
"prettier-plugin-mmd": minor
---

Drop a `;` that Mermaid ignores at the end of a line after a statement that a
comment line continues, as at the end of any other line: after such a comment
line, `style fill:#f00;` becomes `style fill:#f00`. 0.9.0 began to keep such a
`;`, since that line was printed as written, so a `;` that does nothing stayed
there and nowhere else. Now it goes, and a `;` that ends a statement or a
character entity stays.
