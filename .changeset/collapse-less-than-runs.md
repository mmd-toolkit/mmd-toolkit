---
"prettier-plugin-mmd": minor
---

Print the runs of spaces and tabs as one space in a text that holds a `<`, where
mermaid.js draws them the same: `title a  < b` becomes `title a < b`. Since
0.6.0 such a text was kept as written, because a tag such as `<pre>` keeps its
whitespace, although mermaid.js draws only a few texts as HTML. Only those still
stay as written, such as a subgraph title that holds a `<pre>`.
