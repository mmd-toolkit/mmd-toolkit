---
"prettier-plugin-mmd": patch
---

Keep the whitespace around a `,` that a string holds in the `style` of a class
diagram and in the `classDef` of a treemap diagram: `style A content:"a ,  b"`
was printed `style A content: "a, b"`, which gives the style sheet another
string, and is now printed `style A content: "a ,  b"`.
