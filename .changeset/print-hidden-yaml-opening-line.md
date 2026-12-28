---
"prettier-plugin-mmd": minor
---

Print the line that opens a hidden `---` block without spaces and tabs at its
end. Earlier versions printed the whole block as written because mermaid.js does
not read it as YAML, but those spaces and tabs change nothing that it reads; the
rest of the block still stays as written.
