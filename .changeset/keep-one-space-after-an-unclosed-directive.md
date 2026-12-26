---
"prettier-plugin-mmd": patch
---

Fix formatting that added one more space on every run after a `%%{` directive
that is not closed, where an `end`, a `}`, or, in braces without other text,
another directive follows it: `B["style:#x"]; %%{x y end;C[#p;]` now keeps its
one space.
