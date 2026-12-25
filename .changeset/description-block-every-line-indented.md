---
"prettier-plugin-mmd": minor
---

Indent `accDescr { … }` blocks under their keyword in more places: in a
`subgraph` or an agentflow `flow`, with an unclosed directive or no `}`, after a
comment or a directive that stands before the `{`, and on the header line of a
`classDiagram`. Earlier versions left such lines as written, as moving a line
can change the text that mermaid.js reads (since 0.10.0 beside an unclosed
directive), or printed them out of line (since 0.3.0 for a `{` on its own line,
0.9.0 for `treemap`). A line whose move changes that text still stays, such as
the second line of text in a `subgraph`.
