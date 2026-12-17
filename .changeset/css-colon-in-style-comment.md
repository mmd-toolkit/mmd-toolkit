---
"prettier-plugin-mmd": patch
---

Fix a `:` inside a comment, a string, or `url(` of a `style` or `classDef` being
taken as the colon of its key, in `flowchart`, `swimlane`, `agentflow`, `state`,
`block`, and `treemap` diagrams: `style A fill:red,url(http://x)` in a `state`
diagram is now printed `style A fill: red, url(http://x)` instead of
`style A fill: red, url(http: //x)`.
