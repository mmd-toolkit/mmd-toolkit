---
"prettier-plugin-mmd": patch
---

Fix a `flowchart`, `agentflow-beta`, or `sequenceDiagram` block where moving
`end` to its own line made mermaid.js reject the formatted diagram or give a
`subgraph` another id: `A->>B: style:#x;;autonumber %%{b}%%; end %% c;` in a
`loop` is now kept on one line. So is a line such as
`x["style:#x"]-->click;subgraph a;accDescr {} end; end;`, where moving `end`
removed the `;` before the empty `accDescr`.
