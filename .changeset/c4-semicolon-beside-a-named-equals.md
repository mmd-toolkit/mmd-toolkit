---
"prettier-plugin-mmd": minor
---

Print a `;` that mermaid.js ignores beside the `=` of a named attribute of a
`C4` diagram, or between its `$` and its key, touching the key or the value:
`$descr  ;   =   "V"` is now printed `$descr; = "V"`. The whitespace around such
a `;` stayed as written so that it could not change which `;` mermaid.js
ignores, which left uneven gaps around the `=`. mermaid.js reads neither the `;`
nor that whitespace, so it is now removed, while a gap that also holds a comment
or a directive still stays as written.
