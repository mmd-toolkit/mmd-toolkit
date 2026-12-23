---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs between two words of a `kanban` or `mindmap` icon
or class as one space: `:::alpha   beta` becomes `:::alpha beta`. The run stayed
as written like the rest of the text, but the words are a list of classes that
draws the same with one space, so one list came out in several forms. Now the
words are one space apart, and a mindmap whose CSS can read the value of a
`class` attribute still keeps its runs.
