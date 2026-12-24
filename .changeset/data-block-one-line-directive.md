---
"prettier-plugin-mmd": minor
---

Print a one-line `@{ ... }` that holds a directive, or starts as `---x`, with
one space inside each end: `A@{---x}` becomes `A@{ ---x }`. Version 0.5.0 began
to print these spaces and left such a block without them, to keep the text of a
directive. That text still stays as written.
