---
"prettier-plugin-mmd": patch
---

Keep mermaid.js from reading a name or value as a diagram title in
`sequenceDiagram` and `requirementDiagram`, for example by formatting
`A->>title:hello` as `A ->> title:hello` instead of `A ->> title: hello`.
