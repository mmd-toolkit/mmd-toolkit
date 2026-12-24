---
"prettier-plugin-mmd": minor
---

Format the lines around a form that mermaid.js ignores before a header, such as
a `---` block after a comment: a run of empty lines there becomes one, and an
indented `%% c` moves to column one. All of these lines had been kept as
written, so that the block could not become frontmatter, which left the comments
beside it unlike any other comment. The empty line before a `---` line that
starts the text still stays for that reason.
