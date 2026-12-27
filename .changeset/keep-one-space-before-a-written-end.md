---
"prettier-plugin-mmd": patch
---

Fix `flowchart` and `swimlane` formatting that added one more space before an
`end` on every run: on a line that is kept as written, `end; end;` now keeps its
one space.
