---
"prettier-plugin-mmd": patch
---

Keep whether whitespace stands before and after a `,` in the `classDef` of a
`class` diagram whose styles hold one `:`: `classDef k fill:rgb(1 ,  2,3)` was
printed `classDef k fill: rgb(1, 2, 3)` and is now printed
`classDef k fill: rgb(1 , 2,3)`. Version 0.6.0 began to print no space before a
`,` and one after it, so that styles look the same in every diagram type, but
mermaid.js 10.9.8 draws such a line as the text of a class member, where the
added and removed spaces show. The spaces stay where you wrote them again, and a
`classDef` whose styles hold two `:`, as in `fill:red,stroke:blue`, is still
printed with one space after the `,`.
