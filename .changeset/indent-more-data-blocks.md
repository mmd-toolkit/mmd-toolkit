---
"prettier-plugin-mmd": minor
---

Format a `@{ ... }` block also where spaces follow its `@{`, where it touches an
empty `@{}`, where a line of its values holds a directive, and where a
`sequenceDiagram` block is indented with tabs: a `label: x` written at the first
column under `A@{ ` is now indented one level inside its statement. Since 0.5.0,
such blocks were left as written so that moving their lines could not change
what mermaid.js reads, although it reads these the same, so they stood out of
line with the statements around them. A block that moving would change, such as
one with a directive written over several lines, is still left as written.
