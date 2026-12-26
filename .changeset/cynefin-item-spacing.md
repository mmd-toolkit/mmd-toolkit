---
"prettier-plugin-mmd": patch
---

Keep touching parts of a cynefin line together when a space would make
mermaid.js read a `;` it ignores, so `complex "style:"accDescr{# x %% y};` stays
as written and still parses.
