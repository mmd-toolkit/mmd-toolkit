---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs before a `%%{ … }%%` directive at the end of a line of
an `accDescr { … }` block that a comment line joins to the line before it, as
the rest of such a line is kept: `y`, two spaces, and `%%{init: {}}%%` there was
printed with one space between them.
