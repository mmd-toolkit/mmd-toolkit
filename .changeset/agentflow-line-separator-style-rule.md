---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` lines where printing a space in place of a U+2028 or U+2029
changed a label or made mermaid.js reject the output: in `B["style"];`, U+2028,
`C[":#x;"]`, the label `:#x;` became `:#x`, and the character now stays.
