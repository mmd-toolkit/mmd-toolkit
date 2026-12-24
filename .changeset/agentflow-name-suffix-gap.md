---
"prettier-plugin-mmd": minor
---

Print the `[` of a title and the `@{` of a data block right after an agentflow
flow or connector name also where the name holds an empty string or `click`:
`connector I "" J [T]` becomes `connector I "" J["T"]`. Since 0.5.0 they had
touched only a name of one part, so like headings were spaced in two ways,
although mermaid.js trims the whitespace there. It stays where it ends the id of
a `click`, as in `flow F click G [T]`.
