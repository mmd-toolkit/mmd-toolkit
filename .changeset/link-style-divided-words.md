---
"prettier-plugin-mmd": patch
---

Fix formatting that added a space before the first style of a `linkStyle` after
a directive, or where a directive divides `fill` or `stroke:`: in `flowchart`
and `agentflow-beta`, `linkStyle default %%{init: {}}%%stroke:red` now stays as
written, so that the arrowhead keeps its colour and no `fill:none` is added.
