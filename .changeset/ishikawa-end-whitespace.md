---
"prettier-plugin-mmd": minor
---

Leave out every whitespace character at the end of the text of a node of an
`ishikawa` diagram, and not only spaces and tabs: a no-break space or a U+3000
at the end of a line goes. Earlier versions kept such a character as a part of
the text, which left something at the end of the line that nothing shows.
mermaid.js trims it, so the figure stays the same, and the same character inside
a text stays.
