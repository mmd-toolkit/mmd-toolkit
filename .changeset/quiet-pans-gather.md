---
"prettier-plugin-mmd": minor
---

Print one space before a directive that a U+2028 or a U+2029 cuts in a `title`,
`accTitle:`, or `accDescr:` line. Earlier versions kept the spaces there because
mermaid.js reads the rest of the directive as a part of the text. A line that
mermaid.js draws differently with one space, such as the `accTitle:` of a `pie`,
stays as written.
