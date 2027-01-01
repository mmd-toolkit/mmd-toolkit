---
"prettier-plugin-mmd": patch
---

Keep the `click` link of a `swimlane` subgraph, which formatting removed by
changing the subgraph's id: a line such as
`A;style A fill:#f00,stroke:red;subgraph "S"accDescr {} %%{wrap}%%;` now stays
as written.
