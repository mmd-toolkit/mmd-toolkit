---
"prettier-plugin-mmd": patch
---

Keep a run of spaces before a first `stroke:` or numbered `fill` of a
`linkStyle` in a `flowchart`, the `stroke:` one only with the `handDrawn` look:
`linkStyle 0  fill:red` stays as written, since with one space some versions of
mermaid.js draw the link otherwise.
