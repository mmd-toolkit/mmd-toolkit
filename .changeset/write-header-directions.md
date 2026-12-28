---
"prettier-plugin-mmd": minor
---

Write the direction of a `flowchart`, `swimlane`, or `agentflow-beta` header as
a word: `flowchart` alone becomes `flowchart TD`, `agentflow-beta<` becomes
`agentflow-beta RL`, and `graph>` becomes `graph LR`. 0.6.0 kept the direction
of a flowchart header as written because some versions of mermaid.js draw `TB`
and `TD` differently, so headers that draw the same figure could be written in
several ways. Now the direction is written wherever every such version draws it
the same, and `TD` stays out where it would change the figure, such as in a
flowchart with a subgraph that no link joins to the outside.
