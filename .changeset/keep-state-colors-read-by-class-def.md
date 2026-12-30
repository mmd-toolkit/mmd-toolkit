---
"prettier-plugin-mmd": patch
---

Keep a color as written in a state diagram whose `classDef` writes, after a `}`,
a CSS selector that compares colors: with
`classDef c } [style*="#ABC"] { opacity:0.2`, `classDef d fill:#ABC` keeps
`#ABC`.
