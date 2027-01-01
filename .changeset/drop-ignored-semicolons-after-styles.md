---
"prettier-plugin-mmd": minor
---

Drop a `;` that mermaid.js ignores after the styles of a `style` or `classDef`
statement also where more stands on its line: `classDef c fill:#f00; %% c`
becomes `classDef c fill: #f00 %% c`. Since 0.5.0 a `;` with a comment or a
directive after it on the same line was kept, in case the line were read
differently without it, so the styles before it stayed unformatted. It is now
dropped where every `;` there can go and mermaid.js still reads the line the
same, and kept otherwise, as in `fill:#f00;;`, whose first `;` ends `#f00;`.
