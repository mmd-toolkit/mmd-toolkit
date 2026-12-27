---
"prettier-plugin-mmd": patch
---

Fix `flowchart` and `swimlane` output that mermaid.js rejects for a directive
between a link label and its node: `A -->|a|%%{init: {}}%%B` was printed
`A -->|a| %%{init: {}}%% B`, and is now `A -->|a| %%{init: {}}%%B`.
