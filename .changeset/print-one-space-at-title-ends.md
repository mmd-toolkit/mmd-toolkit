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
`subgraph Alpha  Beta`. 0.6.0 left the whole title of such a subgraph or flow as
written, since a run between words can change where the title wraps, so a run at
an end stayed too, though mermaid.js draws it the same as one space, and one
figure had several spellings. Now the runs between words stay as written and a
run at an end is printed as one space.
