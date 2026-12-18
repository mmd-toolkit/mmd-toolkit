---
"prettier-plugin-mmd": patch
---

Keep whether whitespace stands before and after a `,` in the `classDef` of a
class diagram whose styles hold one `:`, which mermaid.js 10.9.8 draws as the
text of a class member: `classDef k fill:rgb(1 ,  2,3)` was printed
`classDef k fill: rgb(1, 2, 3)` and is now printed
`classDef k fill: rgb(1 , 2,3)`.
