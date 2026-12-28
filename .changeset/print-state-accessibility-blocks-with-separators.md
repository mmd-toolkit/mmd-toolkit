---
"prettier-plugin-mmd": minor
---

Format a state diagram `accDescr { ... }` block that has a U+2028 or U+2029
before its `{` or in its text: `accDescr`, U+2028, `{a}` becomes `accDescr: a`.
Earlier versions kept such lines as written because mermaid.js can read a line
differently with a space there, which left invisible characters that draw the
same without them. Now only a line on which a direction follows the block is
kept.
