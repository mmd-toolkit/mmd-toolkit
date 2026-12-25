---
"prettier-plugin-mmd": patch
---

Keep a `flowchart` subgraph line as written, such as `subgraph "S"accDescr {}`
followed by a space or `subgraph  S` with two spaces, where removing the
whitespace would change an id that the diagram names: with `click S href "u"`
after `end`, the first had been printed as `subgraph S` with `accDescr {}` below
it. 0.11.0 began to print it so because only the id of the subgraph changes, but
a statement that names the id then finds another thing: mermaid.js 10.9.8 gave
the frame of the formatted diagram the class `clickable`, which the written one
does not have. A diagram that names no such id is still formatted.
