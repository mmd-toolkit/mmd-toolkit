---
"prettier-plugin-mmd": minor
---

Print a line that ends with a closed directive the same whatever the directive
holds: `title T  %%{init: {a;b}}%%  ` was printed as written and is now printed
`title T %%{init: {a;b}}%%`. Since 0.6.0 the directives that end a line are
printed in one form, but a line whose directive holds a `;` or a line break was
left as written, because the character was taken for a part of the line, so one
line came out in several forms. mermaid.js removes such a directive whole before
it reads the line, so the line is now printed as with any other directive.
