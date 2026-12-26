---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` formatting of a flow or connector name that is empty or a
click id, which mermaid.js then rejected or drew differently, or which changed
again on the next run. For example, in
`A-->click;style A fill: red;B:[#z];connector "" ;` the space before the last
`;` now stays.
