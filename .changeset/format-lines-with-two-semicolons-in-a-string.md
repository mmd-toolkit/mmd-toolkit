---
"prettier-plugin-mmd": minor
---

Format a line where the `;` that mermaid.js ignores stands inside a string, next
to another `;`: `0:"style x fill:#f00;;"` in a `packet` diagram is now printed
`0: "style x fill:#f00;;"`. Such a line stayed as written because dropping one
of the two `;` changes which one mermaid.js ignores, which left the whole line
unformatted although no `;` of a string is ever dropped. Two such `;` outside a
string, as in `classDef zz color:#f00;;` in a `treemap` diagram, still keep the
line as written.
