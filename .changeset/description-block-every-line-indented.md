---
"prettier-plugin-mmd": minor
---

Indent the lines of an `accDescr { … }` block one level inside it in more
places: in a `subgraph` or an agentflow `flow`, where a directive in the block
is not closed, and where no `}` closes the block. These lines had been kept as
written (since 0.10.0 beside a directive that is not closed) because moving a
line can change the text that mermaid.js reads, so a line could stand to the
left of its block. A line whose move changes that text still stays, such as the
second line of text in a `subgraph`.
