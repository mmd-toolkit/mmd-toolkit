---
"prettier-plugin-mmd": patch
---

Fix a `flowchart`, `agentflow-beta`, or `sequenceDiagram` block where moving
`end` to its own line made mermaid.js reject the formatted diagram:
`A->>B: style:#x;;autonumber %%{b}%%; end %% c;` in a `loop` is now kept on one
line.
