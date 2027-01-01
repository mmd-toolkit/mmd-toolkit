---
"prettier-plugin-mmd": patch
---

Fix the error `Maximum call stack size exceeded` that formatting stopped with
where a mapping of the frontmatter holds itself through a YAML alias, as in
`themeVariables: &a { x: *a }`.
