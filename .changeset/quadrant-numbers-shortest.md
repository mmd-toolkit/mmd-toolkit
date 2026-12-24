---
"prettier-plugin-mmd": minor
---

Print the coordinates of a point of a `quadrantChart` and the number of its
`radius` in the shortest form: `[0.30, 0.6] radius: 0010` becomes
`[0.3, 0.6] radius: 10`. Earlier versions kept these numbers as written, because
mermaid.js stores a coordinate as a text, so the same point could stand in
several spellings. The figure is the same, and a value that is no plain number,
such as `002px`, stays as written.
