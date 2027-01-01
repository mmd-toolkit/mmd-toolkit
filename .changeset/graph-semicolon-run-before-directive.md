---
"prettier-plugin-mmd": minor
---

Drop every `;` of a run that only directives follow, on a `flowchart`,
`swimlane`, or `agentflow` line that holds a style text: `A[style:#x];; %%{x}%%`
becomes `A[style:#x] %%{x}%%`.
