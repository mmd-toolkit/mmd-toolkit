---
"prettier-plugin-mmd": patch
---

Keep the colors and the whitespace beside the commas of a `style` line of a
state diagram whose only `:` stands in a later style, such as
`style A fill,stroke:#ABC`. mermaid.js 10.9.8 draws such a line as text, so the
lower case `#abc` and the added space changed the diagram.
