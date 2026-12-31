---
"prettier-plugin-mmd": minor
---

Print `direction TD` as `direction TB` unless the text selects dagre, in an
`agentflow` diagram and in the cases of a `flowchart` that only `dagre` draws
differently, such as the `TD` of a `flow` around a `flow` with no direction of
its own. 0.11.0 began to print `TB` inside these diagrams and kept `TD` where
some versions of mermaid.js draw the two differently, so a text whose default
layout draws both the same also kept two forms. The `TD` now stays where the
difference can be drawn, such as in a text with `layout: dagre`.
