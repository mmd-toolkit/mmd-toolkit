---
"prettier-plugin-mmd": minor
---

Print a C4 alias without quotes also where it holds a character such as `$`,
`%`, or a non-ASCII letter: `Person("é$", "A")` becomes `Person(é$, "A")`. The
quotes were kept for such names, but mermaid.js reads the name the same without
them where a `,` follows.
