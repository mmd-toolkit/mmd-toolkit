---
"prettier-plugin-mmd": patch
---

Print a `direction` statement that stands on the line of an `end` on a line of
its own, as in `end; x direction TB`, in `flowchart`, `swimlane`, and
`agentflow` diagrams. Before, the indented line made mermaid.js reject the
formatted diagram.
