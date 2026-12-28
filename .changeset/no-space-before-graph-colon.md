---
"prettier-plugin-mmd": patch
---

Print no space before the `:` of `accTitle` or `accDescr` in `flowchart`,
`swimlane-beta`, and `agentflow-beta` diagrams also where a directive follows
the `:`: `accDescr : %%{init: {}}%% text` is now printed
`accDescr: %%{init: {}}%% text`.
