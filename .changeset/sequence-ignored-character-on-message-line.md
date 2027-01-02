---
"prettier-plugin-mmd": patch
---

Keep `(a)->>B: x` in a `sequence` diagram on one line, as `(a) ->> B: x`,
instead of splitting it into `(` and `a) ->> B: x`, which mermaid.js 10.9.8 and
11.7.0 reject. A `(` before a keyword, as in `(else a->>B: x`, stays on its line
too where those versions read a message from it on.
