---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs at the end of an `agentflow` flow title as one
space also inside an unclosed attribute value, as in a `flowchart` subgraph
title: `flow F["<a href='x>  "]` becomes `flow F["<a href='x> "]`.
