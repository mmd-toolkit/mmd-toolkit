---
"prettier-plugin-mmd": minor
---

Print the `accDescr { }` block of an `eventmodeling` diagram with its lines
indented and each run of spaces as one, and one space before an `accTitle` or
`accDescr` that follows the header or a description block on its line:
`eventmodeling   accDescr { A   B }` becomes `eventmodeling accDescr { A B }`.
Earlier versions kept the block as written, since mermaid.js reads the keyword
and the braces into the description, which left its runs and its indentation as
typed. A reader of the description gets every run as one space, so a run is now
only replaced by another, never added or removed, and a brace that touches its
text stays against it.
