---
"prettier-plugin-mmd": minor
---

Print one space after a comma before `stroke:` in a `linkStyle`,
`fill: red,stroke: #f00` as `fill: red, stroke: #f00`, unless the text sets the
`look` to `handDrawn`. 0.6.0 began to keep that whitespace as written, since the
hand-drawn look takes the color of the arrowheads from a style that starts with
`stroke:`, so texts without that look also kept two forms that draw the same.
The whitespace now stays where the text sets that look.
