---
"prettier-plugin-mmd": minor
---

Format the lines that a directive that is not closed joins in `class` and
`state` diagrams: in a `state` diagram, `A   -->   B %%{wrap foo` before
`C   -->   D` becomes `A --> B`, `%%{wrap foo`, and `C --> D` on lines of their
own. Earlier releases printed such a line as written, since mermaid.js reads it
together with the next one. The diagram is the same when the statements on those
lines are formatted, so only what the directive takes now stays as written.
