---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` output that a second formatting changed, where directives
and the `end` follow a `click` statement on its line:
`click A href click "/go" ;%%{wrap}%% end` is now printed at once without the
`;` and the space before it.
