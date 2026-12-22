---
"prettier-plugin-mmd": patch
---

Fix a `:` inside a string or `url(` of a style being taken as the colon of its
key, in the `style` of `flowchart`, `swimlane`, `agentflow`, `state`, and
`block` diagrams and in the `classDef` of `flowchart`, `swimlane`, `agentflow`,
and `class` diagrams: in a `state` diagram, `style A fill:red,url(http://x)` was
printed `style A fill: red, url(http: //x)` and is now printed
`style A fill: red, url(http://x)`.
