---
"prettier-plugin-mmd": patch
---

Keep the blank line after a statement on the header line, or the space at the
end of a line, when an ignored `;` or a directive follows a hidden form.
mermaid.js 11.7.0 and later reject `pie accTitle: %%{! style:#x}%%;` with
neither before `"a":1`.
