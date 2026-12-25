---
"prettier-plugin-mmd": patch
---

Keep the line breaks of a `treemap` `classDef`, and the space before its `;`,
where changing them changes the drawing: `classDef`, a line break, and
`zz fill:#f00;` was joined into one line, which colors the class.
