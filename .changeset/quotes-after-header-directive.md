---
"prettier-plugin-mmd": patch
---

Fix quotes in `architecture-beta`, C4, `classDiagram`, `gitGraph`, `mindmap`,
and `wardley-beta` diagrams, and spaces and line separators in `mindmap`
diagrams, that took two formats to add or drop where printing moves a text to
another line: `gitGraph %%{init: {}}%% branch "a"` is now printed with
`branch a` at once.
