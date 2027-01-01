---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs, class lists, and colors as written where the
settings hold a `fontFamily` list, a list in `themeVariables`, or CSS in a
mapping there, as in `cynefin: { textColor: "red; white-space: pre" }`: under
`theme: forest` with `fontFamily: ["arial; white-space: pre"]`,
`title My    plan` of a `gantt` chart is no longer printed `title My plan`.
