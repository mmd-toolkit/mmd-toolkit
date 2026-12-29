---
"prettier-plugin-mmd": patch
---

Keep a run of spaces and tabs in the label of a `block` shape where a style that
starts with `color:` or `text-align:` makes mermaid.js draw it: with
`style A color:red;white-space:pre`, `A["Label   x"]` is no longer printed as
`A["Label x"]`.
