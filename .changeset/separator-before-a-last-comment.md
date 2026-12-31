---
"prettier-plugin-mmd": minor
---

Print a line break in place of a line or paragraph separator (U+2028, U+2029)
that stands before a comment line or that ends a `%%` comment with text after
it: `A`, U+2028, `%% c`, and `--> B` in a flowchart become `A`, `%% c`, and
`--> B` on three lines. Earlier versions kept such lines as written because
mermaid.js removes the comment line with its line break and reads the lines
around it as one, which left an invisible character in lines that were not
formatted. The line break reads the same there, and the character still stays
where a line break would change that, such as in a name that goes on over the
comment line.
