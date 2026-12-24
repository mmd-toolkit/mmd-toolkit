---
"prettier-plugin-mmd": minor
---

Indent each `@{ ... }` block of a statement that holds several blocks: the lines
of both blocks in `A@{ ... } --> B@{ ... }` stand one level inside the
statement. Earlier versions kept them as written, because the second block
starts on a line that the first one moves, so the blocks of one diagram were
indented in different ways. Now only blocks that touch each other stay as
written.
