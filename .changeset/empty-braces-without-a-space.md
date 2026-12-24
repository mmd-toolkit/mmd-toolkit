---
"prettier-plugin-mmd": minor
---

Print empty braces without spaces inside them, also those of an entity, a state,
a `usecase` metadata block, or a one-line `accDescr` block that hold only
directives: `A { }` becomes `A {}`, and `A@{ }` becomes `A@{}`. The space was
printed to match filled braces (since 0.6.0 for `@{ }`), but it stood beside an
empty `accDescr {}` without one. A `class` body keeps `{ }`, since some versions
of mermaid.js reject `class A {}`.
