---
"prettier-plugin-mmd": patch
---

Fix spacing and line breaks that made mermaid.js reject a `flowchart`,
`swimlane`, or `agentflow` diagram or change how it reads a `;` in a value. For
example, `A-->click;style A fill:red;B["a:b"]-->C#35;` now formats as
`A --> click;style A fill: red;B["a:b"]-->C#35;`.
