---
"prettier-plugin-mmd": patch
---

Keep a link label of an `agentflow` or `swimlane-beta` diagram in its written
form where the other form would change which `;` mermaid.js reads, as in
`A["style:"]-->|text|B["#x;"]`, where the label of `B` changed from `#x` to
`#x;`.
