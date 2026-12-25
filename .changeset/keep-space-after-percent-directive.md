---
"prettier-plugin-mmd": patch
---

Keep the spaces after a comment such as `%%%%{x}%%`, which is `%%` alone once
its directive is removed, wherever the spaces after `%%` are kept. Without them
mermaid.js could reject or redraw the printed diagram: a flowchart line
`%%%%{x}%% ` lost its trailing space.
