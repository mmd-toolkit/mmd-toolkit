---
"prettier-plugin-mmd": minor
---

Print braces that hold nothing as `{}` in `erDiagram`, `stateDiagram`,
`flowchart`, `agentflow`, `kanban`, and `usecase`, and leave out the spaces
inside the braces of an entity, a state, or a `usecase` metadata block that hold
only directives: `A { }` becomes `A {}`, and `A@{ }` becomes `A@{}`. The space
was printed to match a `class` body and, for data blocks since 0.6.0, a filled
`@{ shape: circle }`, but these braces do not need it, and it stood beside an
empty `accDescr {}` printed without it. Empty braces now touch where mermaid.js
reads them so, as Prettier prints `x = {}`; a `class` body keeps `{ }`, since
some versions reject `class A {}`.
