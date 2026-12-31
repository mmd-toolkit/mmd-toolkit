---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs in the text of a `direction` line that mermaid.js
does not read as one space: `direction LRX   y` becomes `direction LRX y`.
Earlier versions kept that text as written because mermaid.js holds it as a
whole, which left spaces that nothing draws. In an `erDiagram`, a run stays
where an older mermaid.js could read it as a part of a quoted name, also between
two names where the pairs of `"` are not certain.
