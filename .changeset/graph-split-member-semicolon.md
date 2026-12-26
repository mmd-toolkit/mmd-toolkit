---
"prettier-plugin-mmd": patch
---

Keep the `;` members of `flowchart` and `swimlane` subgraphs and of
`agentflow-beta` flows where formatting splits a line at an `accDescr` block or
before `end`, by keeping the line or its spacing as written, as where
`A accDescr {` is followed by `};B-->click;` in a subgraph, or in
`subgraph s;A-->click;B[style];C:[ #x];accDescr{d};end;`. This also keeps
together a line whose split would leave a `;` that the next formatting moves to
a line of its own, or that mermaid.js 10.9.8 would draw differently because a
subgraph is named `;`.
