---
"prettier-plugin-mmd": patch
---

Keep a node such as `%%b`, or a `%% direction` line that sets the direction of a
`subgraph`, on the line of an `accDescr { }` block: `accDescr %%{x}%%{a} %%b`
was split before `%%b`, which removed the node from a `flowchart`.
