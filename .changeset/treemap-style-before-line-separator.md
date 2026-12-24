---
"prettier-plugin-mmd": minor
---

Format the styles of a `treemap` `classDef` also where a U+2028 or U+2029 stands
at their end: `classDef zz fill:red` followed by that character is printed
`classDef zz fill: red` followed by it. Since 0.7.0, which began to print that
space, such a line stayed as written because the character is a part of its last
style, so its styles looked unlike those of the other lines. The character still
stays, since the class is drawn in another way without it.
