---
"prettier-plugin-mmd": minor
---

Drop the spaces at the end of a `mindmap` class line that holds a directive, and
print those before each of its directives as one space, also where a U+3000 or a
`%%` follows a directive: `:::c  %%{x}%%` with a U+3000 and two spaces after it
now prints `:::c %%{x}%%` with the U+3000, and `:::%%{x}%%c  %%{y}%%` prints
`:::%%{x}%%c %%{y}%%`. A class that the CSS of the diagram can read is still
kept.
