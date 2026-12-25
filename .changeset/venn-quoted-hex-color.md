---
"prettier-plugin-mmd": patch
---

Print `style A fill: "#ABC"` as `style A fill: #abc` on the first pass in
`venn-beta` when CSS does not compare `stroke` by value.
