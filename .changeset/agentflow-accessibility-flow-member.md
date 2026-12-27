---
"prettier-plugin-mmd": patch
---

Keep `direction TD` in an `agentflow-beta` `flow` around a `flow` whose only
member is the value of an `accTitle:` or `accDescr`, such as `accTitle: A` for a
node `A`: 0.11.0 printed `TB`, which the dagre layout draws differently. Print
`TB` where such a value in a `global` block, or in an earlier `flow`, takes the
only node of the inner `flow` out of it.
