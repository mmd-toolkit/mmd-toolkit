---
"prettier-plugin-mmd": minor
---

Leave out the quotes of a text of a `quadrantChart` also where its words are
joined by a `_`, or where the name of a point touches a directive:
`quadrant-1 "A_B"` becomes `quadrant-1 A_B`. Earlier versions kept these but
took them from texts such as `"A-B"`, so one chart held both forms, though
mermaid.js reads the same text without them.
