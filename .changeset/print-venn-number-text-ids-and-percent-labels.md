---
"prettier-plugin-mmd": minor
---

Print a Venn `text` name that is a number without quotes where it has no label,
and quote a label that holds a plain `%%`: `text "007"` becomes `text 007`, and
`set B[x%%y]` becomes `set B["x%%y"]`. Earlier versions left every number name
as written and treated a plain `%%` like a comment, so these were not printed
like the names and labels beside them. Now a label that holds a comment or a
directive still stays without quotes.
