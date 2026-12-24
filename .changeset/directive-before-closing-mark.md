---
"prettier-plugin-mmd": minor
---

Print a directive that stands before a closing `}` or `end` on a line of its own
inside the block: `%%{init: {}}%% }` becomes two lines, with the `}` under the
line that opens the block. Until now the directive stayed on the line of the
`}`, at the level of the `}`, as it was written, so the line that closes a block
did not start with what closes it.
