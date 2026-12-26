---
"prettier-plugin-mmd": patch
---

Keep the `pie` or `gitGraph` statement after an empty `accTitle:` or `accDescr:`
as written where a directive inside a directive leaves text that does not parse,
since mermaid.js 10.9.8 can read it as accessibility text: under an empty
`accTitle:` and a line `%%{%%{x}%%y z %% c}%% accDescr:`, `"a":1` stays instead
of becoming `"a": 1`. This also holds past the lines that a `%%{` block that is
not closed takes.
