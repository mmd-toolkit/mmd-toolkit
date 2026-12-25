---
"prettier-plugin-mmd": patch
---

Keep the `;` at the end of a `treemap` line with a `#` color where another `;`
of the line stays: `classDef yy fill:#f00 ; classDef ww color:red;` followed by
spaces was printed `classDef yy fill:#f00 ; classDef ww color:red`, which draws
neither style, and is now printed
`classDef yy fill:#f00 ; classDef ww color:red;`.
