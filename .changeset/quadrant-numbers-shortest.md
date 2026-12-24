---
"prettier-plugin-mmd": minor
---

Print the coordinates of a point of a `quadrantChart` and the number of its
`radius` in the shortest form: `[0.30, 0.6] radius: 0010` becomes
`[0.3, 0.6] radius: 10`. Earlier versions kept them as written, as mermaid.js
stores a coordinate as a text, so one point could stand in several spellings,
though the figure is the same.
