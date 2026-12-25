---
"prettier-plugin-mmd": patch
---

Fix spacing, indentation and dropped empty lines that made mermaid.js read a
name `title` as a title in `requirementDiagram` and `sequenceDiagram`, for
example by printing `element title{` instead of `element title {`.
