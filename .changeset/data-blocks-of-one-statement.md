---
"prettier-plugin-mmd": minor
---

Indent each `@{ ... }` block of a statement that holds several, as in
`A@{ ... } --> B@{ ... }`, one level inside the statement. Earlier versions kept
them as written because the second block starts on a line that the first one
moves. Only blocks that touch each other still stay as written.
