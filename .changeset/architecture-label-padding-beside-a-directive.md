---
"prettier-plugin-mmd": minor
---

Drop the whitespace beside the brackets of an `architecture` title or edge label
also where it holds a directive or a comment: `[ %%{x}%% T ]` becomes
`[%%{x}%% T]`. 0.6.0 began to drop that whitespace but left a label with a
directive or a comment as written, although mermaid.js trims the label after it
has removed both. The whitespace is now dropped as for any label, and brackets
that hold only a directive stay, since mermaid.js rejects them without it.
