---
"prettier-plugin-mmd": patch
---

Print a statement on one line in the first pass where joining its lines cannot
remove a `;`, also with the space that the formatter adds after a `:` and with a
line break that stays inside a string: `style->>+`, a line break, and `B:#x;`
now prints as `style ->> +B: #x;` at once, where formatting took two passes.
