---
"prettier-plugin-mmd": minor
---

Drop the whitespace beside the brackets of an `architecture` title or edge label
also where a directive stands between it and the text: `[ %%{x}%% T ]` becomes
`[%%{x}%% T]`. 0.6.0 began to drop that whitespace but left a label that holds a
directive as written, so the whitespace that mermaid.js drops stayed beside its
brackets. It is now dropped as for any label, and brackets that hold nothing but
a directive stay, since mermaid.js rejects them without the whitespace.
