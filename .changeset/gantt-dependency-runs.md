---
"prettier-plugin-mmd": minor
---

Print the runs of spaces inside the `after` and `until` of a `gantt` task as one
space: `after   a1` becomes `after a1`. They were printed as written because
mermaid.js keeps them in the task data, which left uneven spacing that the chart
does not show. Now they are one space, and ids parted by a tab stay as written.
