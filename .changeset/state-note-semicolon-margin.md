---
"prettier-plugin-mmd": minor
---

Align the body of a `state` note over lines also where it holds a `;` or its
header line holds a directive, drop the spaces at the end of its text, and keep
a space before a directive on its header line, which 0.6.0 began to leave out.
Earlier versions left such a body as written, so it stood out of line beside
other notes. The spaces at the end of an earlier line of the text, such as a
Markdown line break, stay.
