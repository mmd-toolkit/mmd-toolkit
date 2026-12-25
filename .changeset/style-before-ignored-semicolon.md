---
"prettier-plugin-mmd": patch
---

Fix style spacing and line breaks that made mermaid.js reject a `flowchart`,
`swimlane`, or `agentflow` diagram or add a `;` to its text. For example,
`A-->click;style A fill:#f00;` now formats as `A --> click;style A fill:#f00;`.
