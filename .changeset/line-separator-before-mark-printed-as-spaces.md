---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 before a `[`, `]`, `(`, `)`, `|`, `"`, or `:` as the
gap of spaces and tabs is printed: `A ->> B`, U+2028, and `: x` in a `sequence`
diagram is now printed `A ->> B: x`. Earlier versions kept the character as
written, because mermaid.js does not read it as whitespace everywhere, but it is
invisible in an editor, so two parts of a statement looked joined or a line
looked broken, and mermaid.js drew the same figure in both forms. The formatter
now prints such a gap as it prints spaces, and keeps the character where a space
could change what mermaid.js draws, as in `class A`, U+2028, and
`["x direction LR"]`.
