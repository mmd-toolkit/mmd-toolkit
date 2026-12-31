---
"prettier-plugin-mmd": minor
---

Print a `fill` color in lower case where a style sheet compares only the
`stroke` attribute by value, `fill:#ABC` as `fill: #abc`, unless the text sets
the `look` to `handDrawn` or, in a flowchart or agentflow diagram, has an icon
shape with a `form`. 0.11.1 began to keep such a color as written, since a
hand-drawn `fill` goes into the `stroke` attribute, so texts whose look never
puts it there also kept two spellings of one color. The color now stays as
written where the `fill` can reach that attribute.
