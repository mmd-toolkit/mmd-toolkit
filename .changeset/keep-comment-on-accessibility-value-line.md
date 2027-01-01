---
"prettier-plugin-mmd": patch
---

Keep the spacing before a comment on the line after an empty `accTitle:` or
`accDescr:` in `gitGraph` and `pie`: `commit id: "k"%% c` on that line was
printed `commit id: "k" %% c`, which changes the title that 10.9.8 reads.
