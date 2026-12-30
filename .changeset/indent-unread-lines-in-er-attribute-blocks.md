---
"prettier-plugin-mmd": minor
---

Indent the lines of a run of empty pairs of backquotes in the block of an
`erDiagram` entity as the attributes are, drop the spaces and tabs at the end of
those lines, and print empty lines that follow one another as one. Earlier
versions printed such a run as written, since mermaid.js does not read it, which
left its lines at other columns than the attributes. Now only the blanks inside
a directive of the run and after a bare `%%` stay as written.
