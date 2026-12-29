---
"prettier-plugin-mmd": minor
---

Print a directive beside the colon of a `quadrantChart` style like any other
directive between two parts: `radius %%{wrap}%%:  10` becomes
`radius%%{wrap}%%: 10`. 0.3.0 began to format this colon, but left a style with
a directive as written, since it formatted only spaces and tabs beside the
colon, so such a style kept spaces that others lost. Now it is formatted too,
and a style with a comment is still left as written.
