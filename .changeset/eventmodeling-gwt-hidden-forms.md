---
"prettier-plugin-mmd": minor
---

Print the clauses and items of an `eventmodeling` `gwt` statement on lines of
their own also where a `%%{{...}}%%` or a YAML block ends their line:
`gwt 01 given evt A %%{{x}}%%`, with `then evt B` on the next line, becomes five
lines. The clause or item after such a form that ends `gwt 01`, `given`, `when`,
or `then` is indented like the others.
