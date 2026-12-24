---
"prettier-plugin-mmd": minor
---

Print `direction TD` as `direction TB` inside flowchart, swimlane, and agentflow
diagrams. Earlier versions kept it as written, because mermaid.js keeps the word
that is written there in its data, but it draws both the same, so one diagram
could write its top-to-bottom direction two ways. It now has the spelling of the
documentation, and `TD` stays only in a subgraph or a `flow` where some versions
of mermaid.js draw the two differently.
