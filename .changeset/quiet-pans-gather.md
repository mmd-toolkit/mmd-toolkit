---
"prettier-plugin-mmd": minor
---

Print one space before a directive that a U+2028 or a U+2029 cuts in a `title`,
`accTitle:`, or `accDescr:` line: `title T  %%{init: {`, U+2028, and `}}%%`
becomes `title T %%{init: {`, U+2028, and `}}%%`. Earlier versions kept the
spaces there, because mermaid.js reads the rest of the directive as a part of
the text, so the line stood out from one with any other directive. Every version
of mermaid.js draws these lines the same with one space, and a line that it
draws differently, such as the `accTitle:` of a `pie`, stays as written.
