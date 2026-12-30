---
"prettier-plugin-mmd": minor
---

Print a `stroke:` value of spaces and tabs only in a `linkStyle` as one space:
`linkStyle 0 stroke:    ,fill:none` becomes `linkStyle 0 stroke: ,fill: none`.
0.6.0 began to keep such a value as written, since without it mermaid.js colors
the arrowheads from the text that follows; but every length of it draws the
same, so equal statements came out differently. One space stays, so no arrowhead
takes a color that it did not have.
