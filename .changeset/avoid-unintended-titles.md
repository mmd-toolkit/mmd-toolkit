---
"prettier-plugin-mmd": patch
---

Keep mermaid.js from reading the name `title` as a diagram title in
`sequenceDiagram` and `requirementDiagram`, for example by formatting
`A->>title:hello` as `A ->> title:hello` instead of `A ->> title: hello`.
