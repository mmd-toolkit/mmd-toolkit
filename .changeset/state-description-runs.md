---
"prettier-plugin-mmd": minor
---

Print each run of spaces and tabs as one space in the descriptions of a state
that has two or more: `state "d" as A : a  b` becomes `state "d" as A : a b`.
The runs stayed there because some of the versions that count draw every space
where `flowchart.htmlLabels` is `false`, which left them as written in every
other diagram too, where they draw as one space. Now they stay only in a few
cases, such as with that setting.
