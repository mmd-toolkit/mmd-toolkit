---
"prettier-plugin-mmd": patch
---

Keep `TB` in a `flowchart` where two subgraphs write one id in two ways, as an
entity and its replacement or with `"` and `'` around an HTML attribute, which
some versions of mermaid.js draw otherwise with `TD`: `flowchart TB` with an
empty `subgraph "<b a="v">"[T]` and a `subgraph "<b a='v'>"[T]` that holds
`direction LR` and `A --> B` was printed as `flowchart TD`.
