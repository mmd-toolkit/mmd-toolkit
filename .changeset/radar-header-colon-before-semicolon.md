---
"prettier-plugin-mmd": minor
---

Remove the colon of a `radar` header that a `;` touches: `radar-beta:;` after
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%%` is printed `radar-beta;`.
Earlier versions kept it, since some headers are not read without the colon
there, so this header had a colon that others are printed without. mermaid.js
reads a `radar` header before a `;` the same without it, and the colon of a
`cynefin` header still stays.
