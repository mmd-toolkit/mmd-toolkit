---
"@mmd-toolkit/spec": minor
---

Reject an erased click before href in an `agentflow-beta` click statement, as
mermaid.js does: `click A click href "u"` is rejected, while
`click A href click "u"` and `click A click "u"` stay accepted (Click, call, and
href of `diagrams/agentflow.md`, and AgentflowClickUrlStatement of
`ast/agentflow.md`).
