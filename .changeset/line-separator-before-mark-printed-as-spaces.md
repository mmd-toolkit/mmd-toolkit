---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 before a word or a mark such as `[`, `|`, or `:` as a
space is printed there: `flowchart`, U+2028, and `LR` becomes `flowchart LR`.
Earlier versions kept the character because mermaid.js does not read it as
whitespace everywhere, but an editor does not show it, so two parts looked
joined or a line looked broken. It still stays before an arrow, in some places
after one, and where a space could change the drawing.
