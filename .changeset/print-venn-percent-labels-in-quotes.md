---
"prettier-plugin-mmd": minor
---

Quote a Venn label that holds a `%%` that starts no comment or directive, as
other labels are: `set B[x%%y]` becomes `set B["x%%y"]`. Earlier versions
treated every `%%` as the start of a comment.
