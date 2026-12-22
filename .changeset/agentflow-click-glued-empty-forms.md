---
"@mmd-toolkit/spec": minor
---

Accept, in a click statement of `agentflow-beta`, empty description blocks,
empty strings, empty markdown strings, empty calls, and erased clicks that touch
the URL or the `)` before a tooltip, as in `click A href "/u"accDescr {} "tip"`
and `click A call f()click "" "" "tip"` (Click, call, and href of
`diagrams/agentflow.md`).
