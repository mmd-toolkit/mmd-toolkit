---
"prettier-plugin-mmd": minor
---

Drop the empty lines after a comment at the end of a `kanban`, `ishikawa`, or C4
diagram, and print a run of them after a comment that follows a C4 `accDescr`
block as one: `kanban`, ` S`, `%%`, and two empty lines now end right after
`  %%`. Earlier versions kept these lines so that nothing would be read
otherwise, though they draw nothing.
