---
"prettier-plugin-mmd": minor
---

Leave out the spaces, tabs, and form feeds after the last `;` of a `style`,
`classDef`, or `linkStyle` line also where another `;` keeps the line as
written. They had been kept with the line, so such a line could end with spaces
that no other line has, although mermaid.js draws the same without them. A class
diagram keeps them, because it draws them.
