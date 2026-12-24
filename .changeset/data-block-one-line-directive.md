---
"prettier-plugin-mmd": minor
---

Print a one-line `@{ ... }` that holds a directive, or starts as `---x`, with
one space inside each end: `A@{---x}` becomes `A@{ ---x }`. Version 0.5.0 began
to print these spaces and left such a block as written, to keep the text and the
columns of a directive, and to print a block that starts with `---` on one line
as over several lines, so it stood without the spaces that the other blocks
have, although mermaid.js reads it the same with them. The text of the directive
itself still stays as written.
