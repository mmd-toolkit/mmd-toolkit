---
"prettier-plugin-mmd": minor
---

Split a one-line `@{ ... }` block that is longer than the print width into one
entry per line also where its keys are in quotes and touch their values:
`A@{ "shape":"rect", "label":"…" }` with a long label now takes one line for
`"shape": "rect"` and one for the label, as a block without quoted keys does.
