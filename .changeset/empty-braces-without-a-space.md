---
"prettier-plugin-mmd": minor
---

Print braces that hold nothing, or only directives, without spaces inside them:
`A { }` becomes `A {}`, `A@{ }` becomes `A@{}`, and `accDescr {%%{init: {}}%% }`
becomes `accDescr {%%{init: {}}%%}`. The space was printed to match filled
braces, but it stood beside an empty `accDescr {}` without one. A `class` body
keeps `{ }`, since some versions of mermaid.js reject `class A {}`.
