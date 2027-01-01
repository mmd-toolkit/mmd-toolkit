---
"prettier-plugin-mmd": patch
---

Keep the quotes of a `flowchart` subgraph name and of an `agentflow-beta` flow
name where removing them breaks the diagram: `subgraph "1call"` was printed
`subgraph 1call`, which mermaid.js rejects.
