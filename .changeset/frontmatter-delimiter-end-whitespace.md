---
"prettier-plugin-mmd": minor
---

Print the `---` lines of a frontmatter without the spaces and tabs at their
ends: a closing line `---` followed by two spaces is now printed `---`. Until
now each of these two lines was kept whole, since mermaid.js reads the closing
line only with the same indentation as the opening one, but that also left
whitespace that nobody sees at their ends. The indentation of a `---` line still
stays, and only the whitespace after `---` goes, as Prettier prints the front
matter of a Markdown file.
