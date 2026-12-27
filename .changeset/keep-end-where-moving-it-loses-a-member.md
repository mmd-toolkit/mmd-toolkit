---
"prettier-plugin-mmd": patch
---

Fix a `flowchart`, `swimlane`, or `agentflow-beta` block where moving `end` to
its own line, or leaving out a `;` after it, lost a `;` that mermaid.js lists in
a `subgraph` or a `flow`: `s["style:#y;"];; %%{init: {}}%% end;` in a `subgraph`
is now kept on one line.
