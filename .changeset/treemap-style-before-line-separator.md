---
"prettier-plugin-mmd": patch
---

Format the styles of a `treemap` `classDef` also where a U+2028 or U+2029 stands
at their end: `classDef zz fill:red` followed by that character is printed
`classDef zz fill: red` followed by it.
