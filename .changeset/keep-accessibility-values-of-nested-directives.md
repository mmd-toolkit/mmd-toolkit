---
"prettier-plugin-mmd": patch
---

Keep the `pie` or `gitGraph` statement that mermaid.js 10.9.8 reads as
accessibility text as written where a directive inside a directive leaves text
that does not parse: under an empty `accTitle:` and a line
`%%{%%{x}%%y z %% c}%% accDescr:`, `"a":1` stays instead of becoming `"a": 1`.
