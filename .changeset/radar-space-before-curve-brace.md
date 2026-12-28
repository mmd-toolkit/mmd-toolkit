---
"prettier-plugin-mmd": minor
---

Print one space before the `{` that opens the values of a `radar` curve:
`curve c{1, 2}` becomes `curve c {1, 2}`. Earlier versions printed the brace
against the name, as if it opened a title; it opens a list of values, which the
space now shows, while the `[` of a title still touches the name.
