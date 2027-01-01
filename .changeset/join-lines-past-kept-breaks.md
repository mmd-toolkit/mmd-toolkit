---
"prettier-plugin-mmd": patch
---

Join the lines of a statement in the first pass where joining them cannot remove
a `;`, also where the formatter adds a space or another line break of the
statement stays, as one inside a string: `style->>+`, a space, a line break, and
`B:#x;` now prints as `style ->> +B: #x;` at once, where formatting took two
passes.
