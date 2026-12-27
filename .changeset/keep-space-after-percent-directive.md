---
"prettier-plugin-mmd": patch
---

Keep the spaces after a comment that is only `%%` once its directive is removed,
so that the `flowchart` line `%%%%{x}%% ` keeps its last space instead of
becoming `%%%%{x}%%`, which mermaid.js can reject or draw differently.
