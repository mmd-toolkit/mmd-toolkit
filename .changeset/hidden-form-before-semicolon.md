---
"prettier-plugin-mmd": patch
---

Keep the blank line after a statement on the header line when an ignored `;`
follows a hidden form; mermaid.js 11.7.0 and later reject
`pie accTitle: %%{! style:#x}%%;` without the one before `"a":1`.
