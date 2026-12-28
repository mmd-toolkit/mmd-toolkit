---
"prettier-plugin-mmd": minor
---

Print no U+2028 or U+2029 beside the directives of an `accDescr` block that
holds nothing else: `accDescr {%%{x}%%`, a U+2028, and `}` becomes
`accDescr {%%{x}%%}`.
