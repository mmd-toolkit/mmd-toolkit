---
"prettier-plugin-mmd": minor
---

Print a bare `inertia` of a `wardley` component in parentheses, as the
documentation of mermaid.js writes it: `component A [0.5, 0.5] inertia` becomes
`component A [0.5, 0.5] (inertia)`. Earlier versions kept the two forms apart
because the syntax has both, so one map could mark the same thing in two ways.
Both draw the same mark, so the map stays as it was.
