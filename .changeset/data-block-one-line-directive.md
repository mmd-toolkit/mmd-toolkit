---
"prettier-plugin-mmd": minor
---

Print one space inside each end of a one-line `@{ ... }` that holds a directive
or starts as `---x`, and after the `{` of an `erDiagram` block that stays on one
line: `A@{---x}` becomes `A@{ ---x }`. Version 0.5.0 began to print these spaces
and left such a block without them, to keep the text of a directive and to print
a block that starts with `---` as one over several lines. mermaid.js reads both
the same with the spaces, and the text of a directive still stays as written.
