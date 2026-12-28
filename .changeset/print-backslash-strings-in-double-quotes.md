---
"prettier-plugin-mmd": minor
---

Print a single-quoted string that holds a backslash between double quotes, as
other strings are: `'a\n': 1` in a `pie` chart becomes `"a\n": 1`. 0.6.0 began
to keep such a string as written on the assumption that it would need an escape,
but mermaid.js reads a backslash the same between either quote mark. A string
that would need an escape, such as one with a double quote, still stays as
written.
