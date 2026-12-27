---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` formatting of a flow or connector name such as `#x` that a
directive, spaces, and a `;` follow, which mermaid.js then rejected. For
example, in `A-->click;connector #x%%{y}%%  ;B` the spaces before the last `;`
now stay.
