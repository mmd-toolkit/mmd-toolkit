---
"prettier-plugin-mmd": patch
---

Fix formatting of a Venn label such as `set A[ %%y; ]`, which lost its text: the
space after `[` now stays, so that `%%` does not start a comment.
