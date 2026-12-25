---
"prettier-plugin-mmd": minor
---

Print one space inside each end of a one-line `@{ ... }` that holds a directive
or starts as `---x`, and after the `{` of an `erDiagram` block that stays on one
line: `A@{---x}` becomes `A@{ ---x }`. Since 0.5.0 such a `@{ ... }` had no
spaces, to keep the text of a directive, though mermaid.js reads both the same.
