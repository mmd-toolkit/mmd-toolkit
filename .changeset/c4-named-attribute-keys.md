---
"prettier-plugin-mmd": minor
---

Print a run of spaces or tabs in the key of a `C4` named attribute as one space,
and indent a line that starts inside a key like the other lines of the call:
`$first  second="V"` becomes `$first second = "V"`. Earlier releases kept the
spaces and columns of a key, as they keep the lines of a quoted value, but
mermaid.js draws no key. The value in quotes is printed as before.
