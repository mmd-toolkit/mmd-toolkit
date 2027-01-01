---
"prettier-plugin-mmd": patch
---

Fix `treemap` output that mermaid.js rejects where a directive ends a line
inside an item: `"a": %%{x}%%` with `1` on the next line is now printed
`"a": %%{x}%% 1` instead of keeping `1` indented on its own line.
