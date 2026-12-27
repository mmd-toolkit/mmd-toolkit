---
"prettier-plugin-mmd": patch
---

Keep `direction TD` in an `agentflow-beta` `flow` around a `flow` whose member
is written as the value of `accTitle:` or `accDescr`, as in `accTitle: A` beside
a node `A`. Version 0.11.0 printed it as `TB`, which some versions of mermaid.js
draw differently.
