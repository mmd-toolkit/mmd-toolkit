---
"prettier-plugin-mmd": patch
---

Keep a run of spaces before a first `stroke:` or numbered `fill` of a
`linkStyle` in a `flowchart`, the `stroke:` one only with the `handDrawn` look
or settings that the formatter cannot read: `linkStyle 0  fill:red` keeps its
two spaces, since with one some versions of mermaid.js draw the link otherwise.
