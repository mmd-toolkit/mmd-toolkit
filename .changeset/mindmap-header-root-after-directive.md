---
"prettier-plugin-mmd": patch
---

Fix the indentation of a mindmap root written after a directive on the header
line, as in `mindmap %%{init: {}}%% r`: a second format moved it, and with nodes
below it the output could be text that mermaid.js rejects.
