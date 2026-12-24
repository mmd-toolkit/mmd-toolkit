---
"prettier-plugin-mmd": patch
---

Keep the whitespace between the id of a `state "d" as X` definition and a `%%`
comment on its line as written in a `stateDiagram`: `state "d" as X   %%   c`
stays as written, where it was printed `state "d" as X %%   c`. Earlier versions
printed one space there, as before any comment, but mermaid.js 10.9.8 to 11.14.0
read that whitespace as part of the id, so the state got another id in the SVG.
Comments elsewhere still get one space.
