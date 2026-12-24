---
"prettier-plugin-mmd": minor
---

Print one space before a directive that touches the end of a line, in most
diagram types: `A --> B%%{wrap}%%` becomes `A --> B %%{wrap}%%`. Such a
directive had been left touching because mermaid.js reads a space before it as a
part of the line, so it looked unlike a comment there. It now stays touching
only where the space would change the drawing or make mermaid.js reject the
diagram.
