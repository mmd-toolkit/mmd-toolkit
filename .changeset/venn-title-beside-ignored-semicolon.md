---
"prettier-plugin-mmd": patch
---

Keep formatting from adding spaces beside an ignored `;` between `title` and its
text in a `venn-beta` diagram, which changed the title that mermaid.js reads:
after a `style` statement on its line, `title ;x` is no longer printed
`title ; x`.
