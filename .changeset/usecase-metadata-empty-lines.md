---
"prettier-plugin-mmd": minor
---

Print the empty lines inside the `@{ … }` metadata of a usecase diagram as
inside any block: a run of them is one empty line, and none stands after the `{`
or before the `}`. Every one had been kept with the rest of the metadata, so a
block could start or end with empty lines, although mermaid.js draws the same
without them.
