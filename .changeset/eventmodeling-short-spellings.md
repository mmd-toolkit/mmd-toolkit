---
"prettier-plugin-mmd": minor
---

Print the frame keywords and the entity types of `eventmodeling` in the short
spellings of the documentation, and frame numbers with two digits:
`timeframe 1 event A` becomes `tf 01 evt A`. Earlier versions kept them because
mermaid.js keeps the written words in its data, but it draws them the same. A
number that the text also writes with another count of zeros stays as written.
