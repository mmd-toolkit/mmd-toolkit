---
"prettier-plugin-mmd": patch
---

Keep a description block with a U+2028 or U+2029 before its text where writing
it with `accDescr:` changed the description: after `A["style;"];` in a
flowchart, `accDescr {`, U+2028, ` :#x;}` was printed as `accDescr: :#x;`, which
mermaid.js reads as `:#x`, and now stays as written.
