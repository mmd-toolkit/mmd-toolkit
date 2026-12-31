---
"prettier-plugin-mmd": patch
---

Fix formatting of a `requirementDiagram` that dropped the quotes of a name or a
class before a line break, so that mermaid.js rejected the output: `element "e"`
with `:::c` on the next line, then a U+2028 and a `%% c` comment, keeps `"e"`.
