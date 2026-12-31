---
"prettier-plugin-mmd": minor
---

Print no U+2028 or U+2029 beside the directives of an `accDescr` block that
holds nothing else: `accDescr {%%{x}%%`, a U+2028, and `}` becomes
`accDescr {%%{x}%%}`. Since 0.6.0 such a character was kept as written, because
it can end a line for mermaid.js, which left an invisible character in a block
where it changes nothing. It is now left out like the spaces there, and stays
where leaving it out would change how the line is read.
