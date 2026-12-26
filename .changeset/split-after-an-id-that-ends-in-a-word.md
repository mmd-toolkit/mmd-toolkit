---
"prettier-plugin-mmd": patch
---

Print the statements of a `flowchart` or `agentflow-beta` on lines of their own
after a node id, a `subgraph` or `flow` name, or a `style`, `classDef`, or
`linkStyle` value that only ends in a reserved word, such as `a-click`,
`_click`, or `fill:x-click`: `A-->a-click; B;` is now printed as two lines
instead of one. The line was kept because mermaid.js reads `click` before a line
break as a keyword, so statements stayed joined also where the word is only part
of a longer name or value, which needs no such care; now only a word that
mermaid.js reads by itself keeps its line, such as the `click` of `A-->1click`.
