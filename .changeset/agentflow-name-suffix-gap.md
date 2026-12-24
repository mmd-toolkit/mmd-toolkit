---
"prettier-plugin-mmd": minor
---

Print the `[` of a title and the `@{` of a data block right after an agentflow
flow or connector name also where the name holds an empty string or `click`:
`connector I "" J [T]` becomes `connector I "" J["T"]`. Since 0.5.0 only a name
of one part had this, as mermaid.js drops some parts of a longer one, though it
also trims the end of the name; the space that ends a `click` id stays, as in
`flow F click G [T]`.
