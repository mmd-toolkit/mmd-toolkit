---
"prettier-plugin-mmd": patch
---

Decide at once which line breaks of a `block` statement with a `;` can go, so
that a second formatting no longer joins more lines: `a<["style:"]>(x,` above
`down)b["#y;"]` is now printed on one line.
