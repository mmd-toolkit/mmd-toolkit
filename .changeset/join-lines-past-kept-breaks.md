---
"prettier-plugin-mmd": patch
---

Print a statement on one line in the first pass where joining its lines cannot
remove a `;`, also where the formatter adds a space or another line break of the
statement stays, as one inside a string: `style->>+`, a space, a line break, and
`B:#x;` now prints as `style ->> +B: #x;` at once, where formatting took two
passes.
