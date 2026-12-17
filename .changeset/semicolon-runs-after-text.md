---
"prettier-plugin-mmd": patch
---

Print the text of a `title`, an `accTitle:` or `accDescr:` line, and a one-line
`accDescr { }` block the same at the first formatting and at the second,
whatever follows a `;` that mermaid.js ignores, a directive, a comment, or a
no-break space included: `title a   b style:#x  ;  %%{x}%%` in a pie chart is
now printed `title a b style:#x; %%{x}%%`, and `accDescr { a   b style:#x  ; }`
in an architecture diagram is now printed `accDescr { a b style:#x; }`. In an
`ishikawa` diagram and in the `accTitle:` and `accDescr:` lines of a
`usecase-beta` diagram, a line with two `;` side by side, or with a `;` after a
directive that holds a line break, is printed the same at the first formatting
too: `title a   b style:#x  ;  %%{x}%%  ;` is now printed
`title a b style:#x ; %%{x}%%;`.
