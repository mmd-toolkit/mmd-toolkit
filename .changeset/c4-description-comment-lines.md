---
"prettier-plugin-mmd": patch
---

Fix forms of `C4` diagrams that needed a second formatting: a U+2028 or U+2029
before a comment, and a directive beside the `;` after a description, as
`accDescr { style:#x } %%{x}%% ;` becoming `accDescr: style:#x %%{x}%%;` at
once.
