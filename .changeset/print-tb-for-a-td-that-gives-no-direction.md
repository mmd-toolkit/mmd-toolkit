---
"prettier-plugin-mmd": patch
---

Print `direction TD` as `direction TB` everywhere that it does not set the
direction of its `subgraph` or `flow`. A `direction TD` before a `direction LR`
of the same `subgraph` stayed `TD` in some diagrams.
