---
"prettier-plugin-mmd": patch
---

Fix formatting that added a space before the first style of a `linkStyle` after
a directive, or where a directive divides `fill` or `stroke:`: in a `flowchart`
with the `handDrawn` look, `linkStyle default %%{init: {}}%%stroke:red` no
longer gets a space before `stroke`, so that the arrowhead keeps its colour.
