---
"prettier-plugin-mmd": minor
---

Format the line up to the `{` of an empty `erDiagram` attribute block that stays
over two lines as the opening line of any block: `A   ["x"]:::c   {` above
`} %% direction RL` becomes `A["x"]:::c {`. 0.9.0 began to keep that line as
written, as the two lines cannot be joined there, which left its spaces unlike
those of the other entities. Now only the break between the braces stays.
