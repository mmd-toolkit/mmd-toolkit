---
"prettier-plugin-mmd": patch
---

Align the body of a `state` note over lines that has a directive on its header
line, and drop the spaces after that directive: `note right of A %%{init: {}}%%`
keeps the space before the directive, and its body moves one level in. Earlier
versions kept such a body as written because the note held a directive, and
0.6.0 began to print `A%%{init: {}}%%`, so the body stood out of line and the
directive ran into the name. mermaid.js removes a directive on the header line
before it reads the note, so only a directive after that line keeps the body as
written now.
