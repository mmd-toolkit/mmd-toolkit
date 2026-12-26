---
"prettier-plugin-mmd": patch
---

Format in one pass an `accDescr` block with a line break between two directives
before its `{`, which a second formatting used to change: `accDescr %%{x}%%`
with `%%{y}%% { D }` on the next line, in an `architecture-beta` diagram, is now
printed `accDescr%%{x}%%%%{y}%%: D` at once. In a `treeView-beta` diagram, the
first formatting used to change what mermaid.js reads there.
