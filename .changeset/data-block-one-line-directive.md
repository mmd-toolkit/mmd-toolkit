---
"prettier-plugin-mmd": minor
---

Print a one-line `@{ ... }` that holds a directive, or starts as `---x`, with
one space inside each end: `A@{---x}` becomes `A@{ ---x }`. Since 0.5.0 such a
block had been left as written, so it stood without the spaces that the other
blocks have, although mermaid.js reads it the same with them.
