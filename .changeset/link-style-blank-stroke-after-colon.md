---
"prettier-plugin-mmd": patch
---

Fix formatting changing the colour of the arrowheads of a `linkStyle` in
flowchart, swimlane, and agentflow diagrams where an empty `stroke:` follows
another colon, as in `linkStyle 0 x: stroke: ,stroke:#f00`. The spaces after the
empty `stroke:` are now kept, as they are in `linkStyle 0 stroke: ,stroke:#f00`.
