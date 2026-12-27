---
"prettier-plugin-mmd": patch
---

Drop the spaces and tabs at the end of the last line of an `accDescr` text
inside a `subgraph`, or an `agentflow` `flow` or `global` body, where a comment
or directive line follows it: `a  ` before `%% c` is now printed `a`.
