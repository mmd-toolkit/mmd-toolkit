---
"prettier-plugin-mmd": patch
---

Fix `stateDiagram` output that mermaid.js draws differently: after a line of
only spaces, a `{` that a `%%` comment touches, as in `{%% c`, and the `{ Y };`
of a state whose name holds `style:#x` now stay on their own line.
