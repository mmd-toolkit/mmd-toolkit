---
"prettier-plugin-mmd": minor
---

Print the name of a requirement or an element of a `requirementDiagram` without
quotes wherever mermaid.js reads it the same:
`"my element.x" - satisfies -> "a.b"` becomes `my element.x - satisfies -> a.b`.
Since 0.8.0 only a name of one plain word had lost its quotes, to leave out any
that mermaid.js could read in another way, so the names of one diagram stood in
two forms. A name that it reads in another way without quotes, such as `"a-b"`,
keeps them.
