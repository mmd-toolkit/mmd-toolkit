---
"prettier-plugin-mmd": minor
---

Print frontmatter whose `---` lines are indented without that indent, and format
its YAML as any other: `---`, `title:   T`, and `---`, each after two spaces,
become the same lines at the first column with `title: T`. Earlier versions kept
such frontmatter as written, because formatted YAML between indented `---` lines
would look broken, so its YAML was never formatted. mermaid.js takes the indent
from the lines before it reads the YAML, so the values are the same, and
frontmatter where a line of the YAML would become a `---` line stays as written.
