---
"prettier-plugin-mmd": patch
---

Keep `(a)->>B: x` in a `sequence` diagram on one line, as `(a) ->> B: x`,
instead of splitting it into `(` and `a) ->> B: x`, which mermaid.js 10.9.8 and
11.7.0 reject. A line such as `(else a->>B: x` or `(accDescr{}a->>B: x` stays as
written.
