---
"prettier-plugin-mmd": minor
---

Drop every `;` of a run that only directives follow, also where a directive
stands before the run, on a `flowchart`, `swimlane`, or `agentflow` line that
holds a style text: `A[style:#x] %%{a}%%;; %%{x}%%` becomes
`A[style:#x] %%{a}%% %%{x}%%`.
