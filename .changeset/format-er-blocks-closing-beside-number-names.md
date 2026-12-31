---
"prettier-plugin-mmd": minor
---

Format an `erDiagram` attribute block or subgraph whose closing line has an
entity `1` or another whole number with a character right after it, such as
`}1b` or `1end`. The whole block was kept as written, since a line break beside
such a number can change how the line is read, which left its attributes without
indentation. Now only that line stays together, and the lines inside are printed
as in any block.
