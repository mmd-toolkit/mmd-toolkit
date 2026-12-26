---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` lines that the formatter needed two runs for, or printed as
text that mermaid.js rejects or reads differently, around a `;`, a style, an
empty line before `end`, or a flow or connector name: `A[style:#x];connector;  `
followed by `B` was printed with `connector;`, which mermaid.js rejects, and is
now printed with `connector`.
