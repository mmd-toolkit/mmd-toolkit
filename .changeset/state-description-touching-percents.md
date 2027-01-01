---
"prettier-plugin-mmd": patch
---

Fix a space added after the `:` of a `stateDiagram` description that starts with
`%%`, in a diagram with a `{` that some versions of mermaid.js read as a
comment: after a line `%x state X {`, `A:%% c` was printed `A: %% c`, which
those versions draw.
