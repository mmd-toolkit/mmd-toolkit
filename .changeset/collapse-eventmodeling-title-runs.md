---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs in an eventmodeling `title` or `accDescr:` line
as one space and leave out those at the end of the line: `title A   B` becomes
`title A B`. The earlier rule kept these lines as written because mermaid.js
reads the spaces as part of the text, but no drawing shows them, so doubled
spaces stayed in the file. They are now removed, and the lines of an
`accDescr { }` block still stay as written.
