---
"prettier-plugin-mmd": patch
---

Fix quotes that took two formats to drop where printing moves a text to another
line, in `architecture-beta`, `classDiagram`, `gitGraph`, `mindmap`, and
`wardley-beta` diagrams: `gitGraph %%{init: {}}%% branch "a"` is now printed
with `branch a` at once.
