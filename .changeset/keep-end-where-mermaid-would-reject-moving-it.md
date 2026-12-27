---
"prettier-plugin-mmd": patch
---

Fix a `flowchart`, `agentflow-beta`, or `sequenceDiagram` block where a line
break beside `end` made mermaid.js reject the formatted diagram or give a
`subgraph` another id: `A->>B: style:#x;;autonumber %%{b}%%; end %% c;` in a
`loop` is now kept on one line.
