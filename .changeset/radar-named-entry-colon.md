---
"prettier-plugin-mmd": minor
---

Print a named entry of a `radar` curve with its colon: `curve c{ North 4 }`
becomes `curve c { North: 4 }`. The first release kept the colon as written,
which left two forms of one entry, also within one curve; now the form of the
mermaid.js examples is printed, and the axes named `accTitle` and `accDescr`
keep their entries as written.
