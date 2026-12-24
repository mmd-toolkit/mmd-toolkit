---
"prettier-plugin-mmd": minor
---

Print every line of an `accDescr {` block one level inside it, also where a
directive is not closed, where no `}` closes the block, and where a directive
stands before the `}` on its line: a line `%%{init: {}}%% }` now stands under
the text of the block and not under `accDescr`. Since 0.10.0 a block whose `}`
such an open directive takes to its line was kept as written, because what the
directive joins cannot move, so its other lines could stand to the left of the
block. Only the joined part stays where it is now.
