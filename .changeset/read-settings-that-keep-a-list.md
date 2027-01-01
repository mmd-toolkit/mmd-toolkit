---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs, class lists, and colors as written where a mapping
of a directive stands over a list of the frontmatter, and keep what
`flowchart.htmlLabels: false` keeps where the formatter cannot read the
frontmatter, such as the two tabs of a `classDiagram` member `+		value`.
