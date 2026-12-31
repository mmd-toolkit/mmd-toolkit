---
"prettier-plugin-mmd": minor
---

Format the styles of a `stateDiagram` `classDef` statement that holds a U+2028
or U+2029 beside a `,`, printing that character as spaces are:
`classDef c fill:#f00` U+2028 `,color:white` becomes
`classDef c fill: #f00, color: white`.
