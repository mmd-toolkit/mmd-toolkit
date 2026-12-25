---
"prettier-plugin-mmd": minor
---

Format the lines before a form that mermaid.js ignores before a header, such as
a `---` block after a comment, in the diagram types that accept one: a run of
empty lines becomes one, and an indented `%% c` moves to column one. These lines
had been kept so that the block could not become frontmatter, which left the
comments beside it unlike any other. The empty line before a `---` line that
starts the text still stays.
