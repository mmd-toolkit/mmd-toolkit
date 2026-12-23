---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs at the end of a line after a `%%{ … }%%` that
mermaid.js does not read as a directive, or after a `---` block below the
header, where the text is read the same without them: a last line `%%{!x}%%`
followed by two spaces in an `info` diagram loses the spaces. They were kept
after every such text, because mermaid.js rejects some statements without them,
so spaces also stayed on lines where nothing needs them. Now they stay only
after a statement that needs them, such as an entry of a `pie` chart with
another entry on the next line.
