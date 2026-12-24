---
"prettier-plugin-mmd": patch
---

Keep the whitespace between the id of a `state "d" as X` definition and a
comment on its line: `state "d" as X   %% c` was printed with one space.
mermaid.js 10.9.8 to 11.14.0 read that whitespace as a part of the id, so the
state got another id in the SVG.
