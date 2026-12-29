---
"prettier-plugin-mmd": minor
---

Print more `quadrantChart` texts without quotes, those with digits, `_`, or `-`
such as `"a1b"`: `"a1b": [0.3, 0.6]` becomes `a1b: [0.3, 0.6]`. 0.8.0 began to
remove quotes but kept them for a digit inside a word, as Mermaid reads what
follows as a new word, so texts that draw the same stood with and without
quotes. Now they go wherever Mermaid reads the same text without them, and a
text such as `"my-title"` keeps them.
