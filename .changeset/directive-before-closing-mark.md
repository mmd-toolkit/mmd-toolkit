---
"prettier-plugin-mmd": minor
---

Print a directive that stands before a closing `}` or `end` on a line of its own
inside the block: `%%{init: {}}%% }` becomes two lines. Until now it stayed on
the line of the `}`, so the line that closes a block did not start with what
closes it.
