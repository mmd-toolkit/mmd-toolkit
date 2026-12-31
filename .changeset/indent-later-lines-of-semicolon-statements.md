---
"prettier-plugin-mmd": minor
---

Indent the later lines of a statement that stays as written because of a `;`:
`r="first" ; content; protected` followed by `"last";` in a `railroad-abnf-beta`
diagram now prints `"last";` one level deeper than the rule and drops the spaces
at the ends of earlier lines. Earlier versions kept the columns of such lines
with the rest of the statement, so that formatting could not change which `;`
mermaid.js ignores, which left them uneven. Now they are indented, since the
indentation has no part in that, while lines inside a string keep their columns.
