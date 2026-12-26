---
"prettier-plugin-mmd": patch
---

Keep the line of an event unindented after the word `section` in a `timeline`
when a `;` that mermaid.js ignores follows the word: below
`accDescr {style:#x} section;`, the line `: e` was indented, which mermaid.js
rejects.
