---
"prettier-plugin-mmd": minor
---

Leave out a U+2028 or U+2029 that ends the name of an `agentflow` `flow` or
`connector` at the end of its line, with the whitespace before it: `flow F` with
two spaces and U+2028 becomes `flow F`. It was kept as a character of the name,
which left an invisible character at the end of the line. mermaid.js draws the
same without it, and one inside a name stays.
