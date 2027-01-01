---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 as one space between the `title` keyword and its text
in `sequence` and `C4` diagrams, between `accDescription` and its text in `C4`,
and before the directives that end a title or accessibility line in diagrams
such as `architecture`: `title`, U+2028, and `T` becomes `title T`. The
formatter kept the character so that the written lines stayed apart, which left
an invisible character where mermaid.js draws a space the same. It is now one
space, and the lines still stay apart where a comment follows the character.
