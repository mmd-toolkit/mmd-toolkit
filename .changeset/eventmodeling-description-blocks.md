---
"prettier-plugin-mmd": minor
---

Print the `accDescr { }` block of an `eventmodeling` diagram with its lines
indented and its runs of spaces as one, and one space between the header and an
`accTitle` or `accDescr`: `eventmodeling   accDescr { A   B }` becomes
`eventmodeling accDescr { A B }`. Earlier versions kept such a line and block as
written, because mermaid.js reads the keyword and the braces into the
description, which left spacing that no reader of the description gets. The
braces and the line breaks still stay where they are.
