---
"prettier-plugin-mmd": patch
---

Keep the backquotes of a `classDiagram` name that open in the middle of a word
where the whole word is not read as a name: ``A --> c`lass` `` was printed
`A --> class`, which mermaid.js rejects.
