---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 before a `[`, `]`, `(`, `)`, `|`, `"`, or `:` as the
gap of spaces and tabs is printed: `A ->> B`, U+2028, and `: x` in a `sequence`
diagram is now printed `A ->> B: x`. Earlier versions kept the character as
written, because mermaid.js does not read it as whitespace everywhere, but it is
invisible in an editor, so two parts of a statement looked joined or a line
looked broken, and mermaid.js drew the same figure in both forms. The formatter
now prints the gap where mermaid.js draws the same figure and keeps the
character where it does not, as in `class A`, U+2028, and ` direction LR`, in a
line of a state diagram that reads `direction` as a word, and in a `classDef`
statement of a state diagram.
