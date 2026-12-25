---
"prettier-plugin-mmd": patch
---

Fix formatting of an ER diagram that split a one-digit number other than `1`
from a name written right after it, such as `2a`, onto two lines, which changed
the figure in mermaid.js 11.7.0. The two now stay on one line.
