---
"prettier-plugin-mmd": patch
---

Print a run of spaces or tabs at an end of a subgraph or flow title as one
space, and drop the quotes of a subgraph name with a run between words and of a
title in brackets with a tab between words when no space is left at an end of
it, where the title is a Markdown string, the subgraph or flow has a data block,
the diagram draws lanes, or its settings declare `white-space`:
``subgraph S["`  Alpha  `"]`` is printed ``subgraph S["` Alpha `"]``, and
`subgraph "Alpha  Beta"` of a `swimlane-beta` diagram is printed
`subgraph Alpha  Beta`. mermaid.js draws the printed forms the same as the
written ones.
