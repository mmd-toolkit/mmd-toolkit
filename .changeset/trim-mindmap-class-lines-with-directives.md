---
"prettier-plugin-mmd": minor
---

Drop the spaces at the end of a `mindmap` class line that holds a directive, and
print those before its first directive as one space, also where a U+3000 or a
`%%` follows the directive: `:::c  %%{x}%%` with a U+3000 and two spaces after
it now prints `:::c %%{x}%%` with the U+3000. A class that the CSS of the
diagram can read is still kept.
