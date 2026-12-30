---
"prettier-plugin-mmd": patch
---

Keep the spaces around directives before an `accDescr` block on the header line
of a `sequence` diagram: `sequenceDiagram %%{wrap}%% accDescr {a;` was printed
as `sequenceDiagram %%{wrap}%%accDescr {a;`.
