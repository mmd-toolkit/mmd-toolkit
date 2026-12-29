---
"prettier-plugin-mmd": minor
---

Print a line break where a U+2028 or U+2029 ends a comment in an `ishikawa`
diagram, unless a comment line follows it: `%%{}%%`, U+2028, `B` is printed on
two lines. Earlier versions kept the character because mermaid.js counts it in
the indentation of the next node, which left an invisible character in the text.
The printed indentation now stands for that character, and it stays only before
a comment line, where a line break would change the indentation.
