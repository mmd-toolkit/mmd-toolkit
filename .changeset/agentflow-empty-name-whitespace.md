---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` formatting that printed text mermaid.js rejects for a flow
or connector named `""` and followed only by whitespace. For example,
`A-->click;style A fill: red;B:[#z];connector "" ;` was printed with
`connector "";` at its end, and now keeps the space.
