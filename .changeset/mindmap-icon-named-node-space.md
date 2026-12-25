---
"prettier-plugin-mmd": patch
---

Keep the space in a mindmap node line such as `::icon (x)` or `- )x(`: without
it the line is read as an icon or as another shape, which draws another diagram
or is rejected by mermaid.js.
