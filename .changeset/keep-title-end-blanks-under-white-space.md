---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs that a declared `white-space` draws at the end of a
`title` of a `sequenceDiagram`, `journey`, or C4 diagram and at both ends of a
Gantt `axisFormat`: `title T   ` stays as written. They were removed as if the
drawing were the same without them, but an underline of the title became shorter
and the labels of the axis moved.
