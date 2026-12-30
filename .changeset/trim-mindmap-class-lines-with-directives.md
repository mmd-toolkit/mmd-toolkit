---
"prettier-plugin-mmd": minor
---

Drop the spaces at the end of a `mindmap` class line that holds a directive also
where a character such as a U+3000 or a `%%` follows the directive:
`:::c %%{x}%%`, a U+3000, and two spaces now print without the two spaces. These
lines were kept as written, though the spaces are only whitespace of the `class`
attribute; a class that the CSS of the diagram can read is still kept.
