---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs in the id of a `kanban` card, as `A  ` and `A [x]`: the
`id` of the card in the drawing holds them. 0.6.0 began to print the id of a
card without the spaces and tabs at its end and before its shape, since
mermaid.js draws the same text, but the `id` in the drawing changed, from `A `
to `A`. Spaces and tabs that are no part of the id, such as those after a shape,
are still left out.
