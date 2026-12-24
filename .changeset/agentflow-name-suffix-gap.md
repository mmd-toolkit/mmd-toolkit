---
"prettier-plugin-mmd": minor
---

Print the `[` of a title and the `@{` of a data block right after an agentflow
flow or connector name also where the name holds an empty string or `click`:
`connector I "" J [T]` becomes `connector I "" J["T"]`. Since 0.5.0 they had
touched only a name of one part, and a name of several parts was kept whole,
because its parts belong to the name even where mermaid.js drops them and
whitespace after `click` ends the click id, so like headings were spaced in two
ways. mermaid.js trims the whitespace at the end of a name, so it now goes, and
it stays where it ends the id of a `click`, as in `flow F click G [T]`.
