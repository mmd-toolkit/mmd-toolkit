---
"prettier-plugin-mmd": minor
---

Leave out the quotes of a text of a `quadrantChart` also where its words are
joined by a `_`, and of the name of a point that holds a closed directive:
`quadrant-1 "A_B"` becomes `quadrant-1 A_B`. Earlier versions kept the quotes of
these texts and took them from others, such as `"A-B"`, so one chart held both
forms. mermaid.js reads the same text without them, and a text that it would
read otherwise, such as `"my_title"`, keeps its quotes.
