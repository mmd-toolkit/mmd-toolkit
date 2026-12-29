---
"prettier-plugin-mmd": minor
---

Format the `error` pseudo-diagram: in `error`, two empty lines, and `%% c  `,
the comment is now printed on the line below `error`, indented, with no spaces
at its end, and the frontmatter is formatted. Earlier versions kept the whole
text as written, since mermaid.js reads nothing from it, which left stray
whitespace and unformatted frontmatter. Only the layout changes now, and a block
before the word `error` that is no frontmatter still is none.
