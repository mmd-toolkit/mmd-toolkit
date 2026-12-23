---
"prettier-plugin-mmd": minor
---

Print the `---` lines of a frontmatter without the spaces and tabs at their
ends: a closing line `---` followed by two spaces is now printed `---`. Until
now these two lines were kept as written, which left whitespace that nobody sees
at their ends, while the other lines of the frontmatter lost theirs. They are
now printed as Prettier prints the front matter of a Markdown file, and the
indentation of a `---` line still stays, since mermaid.js reads the closing line
only with the same indentation as the opening one.
