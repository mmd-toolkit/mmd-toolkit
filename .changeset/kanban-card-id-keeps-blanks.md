---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs in the id of a `kanban` card, as `A  ` and `A [x]`: the
`id` of the card in the drawing holds them. 0.6.0 began to print the id of a
card without the spaces and tabs at its end and before its shape, since
mermaid.js draws the same text, but the `id` in the drawing changed, from `A `
to `A`. The spaces and tabs after a shape, an icon, a class, and a directive
that ends such a line are still left out.
