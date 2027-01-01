---
"prettier-plugin-mmd": minor
---

Print the runs of spaces in a flow title of an `agentflow` diagram as one space
where only `classDef nodes` declares `white-space`, neither a `class` statement
nor `:::` gives that class to the flow, and the text does not select `dagre`:
with `classDef nodes white-space:pre`, `flow F["  left  right  "]` is now
printed `flow F[" left right "]`. 0.10.0 began to keep these runs without
reading the `layout`, since the dagre layout gives the class `nodes` to every
flow, so a title also kept runs that the default layout draws as one space. The
runs now stay only where that class reaches the flow, such as in a text with
`layout: dagre`.
