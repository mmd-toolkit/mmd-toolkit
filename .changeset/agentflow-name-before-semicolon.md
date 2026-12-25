---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` flow and connector names before a `;`, where formatting
could drop a `;` or a space that mermaid.js needs: `connector "" ;` was printed
`connector ""`, which it rejects. Names such as `click F` or `click "" ""` there
no longer change again on a second formatting.
