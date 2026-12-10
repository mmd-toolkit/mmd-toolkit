---
"prettier-plugin-mmd": patch
---

Fix formatting changing the drawing of a `classDef` whose style name ends with a
hexadecimal escape, such as `fil\6c`, in block, state, flowchart, swimlane, and
treemap diagrams. The space after the escape belongs to it, so
`classDef k fil\6c :red` is now printed `classDef k fil\6c : red`; it was
printed `classDef k fil\6c: red`.
