---
"prettier-plugin-mmd": patch
---

Print `direction TD` as `direction TB` also where a link reaches a `flowchart`
subgraph by its generated id: in `subGraph0-->Z`, `subGraph0` is the id of
`subgraph "S"accDescr {} accDescr {}`, and version 0.11.0 kept the `TD` of the
subgraph around it.
