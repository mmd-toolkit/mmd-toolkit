---
"prettier-plugin-mmd": patch
---

Keep the whitespace around a `,` inside `url(` and inside a comment as written
in the `style` and `classDef` of `class`, `block`, and `state` diagrams and in
the `classDef` of `treemap` diagrams, and inside a comment that is not closed in
`flowchart`, `swimlane`, and `agentflow` diagrams too: in a `class` diagram,
`style A fill:url(a,b)` was printed `style A fill: url(a, b)` and is now printed
`style A fill: url(a,b)`. Version 0.6.0 (0.7.0 for `treemap`) began to print one
space after each `,` of a style, so that styles look the same in every diagram
type, but that also added spaces to what you had written inside `url(` and
comments. Those are left as written again, and the `,` between two styles still
gets its space, as in `fill: red, stroke: blue`.
