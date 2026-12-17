---
"prettier-plugin-mmd": patch
---

Print a U+2028 or U+2029 in the gap before a `[`, `]`, `(`, `)`, `|`, `"`, or
`:` as the gap of spaces and tabs is, in every diagram type: `A["x"`, U+2028,
and `]` in a flowchart was printed with the character and is now printed `A[x]`,
and `A ->> B`, U+2028, and `: x` in a sequence diagram is now printed
`A ->> B: x`. mermaid.js draws both forms the same in every version that counts.
A gap before a word or a `{`, a gap with a directive in it, and the gap of the
line that the line rule reads for a `;` stay as written.
