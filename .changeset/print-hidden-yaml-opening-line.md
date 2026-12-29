---
"prettier-plugin-mmd": minor
---

Print the line that opens a hidden `---` block without spaces and tabs at its
end: `---` followed by spaces becomes `---`. Earlier versions printed the whole
block as written because mermaid.js does not read it as YAML. Those spaces and
tabs change nothing that it reads, so they are now left out, while the rest of
the block still stays as written.
