---
"prettier-plugin-mmd": patch
---

Fix output that some mermaid.js versions draw differently or not at all after
two spaces before a `subgraph` name: `subgraph  constructor` stays as written
instead of becoming `subgraph constructor`, and a `direction TD` that such a
name makes matter stays `TD`.
