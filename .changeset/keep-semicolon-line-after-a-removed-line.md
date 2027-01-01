---
"prettier-plugin-mmd": patch
---

Keep a line of `;` at the end of a diagram where the line before it holds
`%%}%%`: removing it made mermaid.js read a directive that it had skipped, so
that `%%}%% %%{init: {"theme": "forest"}}%%` followed by `;` changed the theme.
