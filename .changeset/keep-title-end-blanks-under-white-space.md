---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs that a declared `white-space` draws: at the end of a
`title` of a `sequenceDiagram`, `journey`, or C4 diagram, at both ends of a
Gantt `axisFormat`, before the colon of a `journey` task, and in the margins of
a `state` note. Removing them changed the drawing, such as `ab : 5` printed as
`ab: 5`, which moved the name.
