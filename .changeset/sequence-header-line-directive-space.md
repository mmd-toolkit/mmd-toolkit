---
"prettier-plugin-mmd": patch
---

Keep the space between a directive and a `title`, `accTitle`, or `accDescr`
statement on the header line of a `sequence` diagram:
`sequenceDiagram %%{wrap}%% accDescr {a;` was printed as
`sequenceDiagram %%{wrap}%%accDescr {a;`.
