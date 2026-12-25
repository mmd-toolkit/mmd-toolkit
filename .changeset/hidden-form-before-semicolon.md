---
"prettier-plugin-mmd": patch
---

Keep the blank line that ends a statement on the header line when an ignored `;`
follows a hidden form, as between `pie accTitle: %%{! style:#x}%%;` and `"a":1`,
which mermaid.js 11.7.0 and later reject without it.
