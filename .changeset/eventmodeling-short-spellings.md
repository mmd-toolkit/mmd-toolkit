---
"prettier-plugin-mmd": minor
---

Print the frame keywords and the entity types of `eventmodeling` in their short
spellings and frame numbers with two digits: `timeframe 1 event A` becomes
`tf 01 evt A`. Earlier versions kept them as written, because mermaid.js keeps
the written type and number in its data, but it draws them the same, so one
diagram could hold two spellings of a word. They now have the spelling that the
documentation uses, and a number that the text also writes with another count of
zeros stays as written.
