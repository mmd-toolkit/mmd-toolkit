---
"prettier-plugin-mmd": minor
---

Print a named entry of a `radar` curve with its colon: `curve c{ North 4 }`
becomes `curve c { North: 4 }`. The first release kept an entry without a colon
as written, because Mermaid reads `accTitle:` as the start of a title, but that
left two forms of one entry, also within one curve. Now every name takes the
colon of the Mermaid examples, and only the axes named `accTitle` and `accDescr`
keep an entry without it.
