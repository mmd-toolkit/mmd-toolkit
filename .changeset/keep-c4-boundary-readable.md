---
"prettier-plugin-mmd": patch
---

Fix formatting of a C4 boundary with a U+2028 between `{` and a comment, which
made text that mermaid.js rejects where another comment line followed or a
comment was a bare `%%`. A line break is now printed there, or the text is kept
where a comment is a bare `%%`.
