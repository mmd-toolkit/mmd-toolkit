---
"prettier-plugin-mmd": minor
---

Print one space before a directive that touches the end of a line, in most
diagram types: `A --> B%%{wrap}%%` becomes `A --> B %%{wrap}%%`. It stays
touching where a space would change what mermaid.js draws or make it reject the
diagram.
