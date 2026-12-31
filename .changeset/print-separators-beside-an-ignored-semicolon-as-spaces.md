---
"prettier-plugin-mmd": minor
---

Print U+2028 and U+2029 as spaces also on a line where mermaid.js ignores a `;`:
in a sequence diagram, `A->>B`, U+2028, and `: style x:#f00;` is now printed
`A ->> B: style x:#f00;`. Earlier versions kept the character on every such line
so that formatting could not change which `;` is ignored, which left an
invisible character in your file even where a space changes nothing. Now it
stays only where a space would change which `;` is ignored, or would let a
`direction` line be read.
