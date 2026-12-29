---
"prettier-plugin-mmd": minor
---

Print a `sankey` comment line without the whitespace at its end: a no-break
space after `%% c` is now left out, as a space is. Earlier versions kept every
character of such a line as written, which left an invisible character in your
file. It still stays where nothing but `%%` would remain, which mermaid.js
rejects.
