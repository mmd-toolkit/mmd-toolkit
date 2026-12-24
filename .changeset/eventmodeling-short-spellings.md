---
"prettier-plugin-mmd": minor
---

Print the frame keywords and the entity types of `eventmodeling` in their short
spellings and frame numbers with two digits: `timeframe 1 event A` becomes
`tf 01 evt A`. They had been kept as written, so one diagram could hold both
spellings of a word, although mermaid.js draws them the same. A number that the
text also writes with another count of zeros stays as written.
