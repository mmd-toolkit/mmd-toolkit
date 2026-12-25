---
"prettier-plugin-mmd": patch
---

Keep the `;` at the end of a `treemap` line with several `classDef` statements
where dropping it changes the drawing:
`classDef yy fill:#f00 ; classDef ww color:red;` followed by spaces lost both
styles.
