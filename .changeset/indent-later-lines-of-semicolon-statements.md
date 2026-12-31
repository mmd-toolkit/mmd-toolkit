---
"prettier-plugin-mmd": minor
---

Indent the later lines of a statement that stays as written because of a `;`:
`r="first" ; content; protected` followed by `"last";` in a `railroad-abnf-beta`
diagram now prints `"last";` one level deeper than the rule. Earlier versions
kept the columns of such lines with the rest of the statement, so that
formatting could not change which `;` mermaid.js ignores, although the
indentation has no part in that, and left them uneven. Now only the text between
the indentation and the line end stays, and lines inside a string or a comment
keep their columns.
