---
"prettier-plugin-mmd": patch
---

Keep the line breaks of a `usecase` `@{ ... }` that holds only directives where
joining them changes what mermaid.js reads:
`actor A("style:#x;y")@{%%{init: {}}%%`, a line break, and `} << z; >>` were
printed on one line, from which mermaid.js reads another label and stereotype.
