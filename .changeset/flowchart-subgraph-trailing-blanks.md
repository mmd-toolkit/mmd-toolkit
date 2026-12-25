---
"prettier-plugin-mmd": patch
---

Keep the whitespace after the `{}` of `subgraph "S"accDescr {}` as written where
another statement names the subgraph: with a `click S href "u"` after its `end`,
mermaid.js 10.9.8 linked the formatted diagram and not the written one.
