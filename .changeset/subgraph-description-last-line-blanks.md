---
"prettier-plugin-mmd": patch
---

Drop the spaces and tabs at the end of the last line of an `accDescr` text also
where a directive line follows it inside a `subgraph` or an `agentflow` `flow`
or `global` body, or a comment line inside a `subgraph`: there, `a  ` before
`%% c` is now printed `a`.
