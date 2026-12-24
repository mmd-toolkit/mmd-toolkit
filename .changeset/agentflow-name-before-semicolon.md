---
"prettier-plugin-mmd": patch
---

Fix the printing of an agentflow flow or connector name that ends with an empty
string or `click` before a `;`: `connector "" ;` was printed `connector ""`,
which mermaid.js rejects, and now keeps the one space after `""` that the name
needs, and `connector click F  ;` no longer changes again on a second
formatting.
