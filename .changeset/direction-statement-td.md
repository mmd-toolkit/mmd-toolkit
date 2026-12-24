---
"prettier-plugin-mmd": minor
---

Print `direction TD` as `direction TB` inside flowchart, swimlane, and agentflow
diagrams. Earlier versions kept it because mermaid.js keeps the written word in
its data, but it draws both the same. `TD` stays in a subgraph or a `flow` where
some versions of mermaid.js draw the two differently.
