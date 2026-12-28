---
"prettier-plugin-mmd": minor
---

Print a single-quoted string that holds a backslash between double quotes, as
other strings are: `'a\n': 1` in a `pie` chart becomes `"a\n": 1`. Earlier
versions kept such a string as written on the assumption that it would need an
escape, but mermaid.js reads a backslash the same between either quote mark.
