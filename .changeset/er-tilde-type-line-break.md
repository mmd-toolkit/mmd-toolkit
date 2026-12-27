---
"prettier-plugin-mmd": patch
---

Keep a line break in an `er` diagram where removing it would make a `~` type
take in the text after it, so that mermaid.js rejects the formatted diagram:
`List~int~` and `a "x~"` on two lines of an attribute block stay on two lines.
