---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs that end a line after an `agentflow` `flow` or
`connector` name that holds a `click`, an empty string, or a directive, and
those before the title or data block after a name that holds a directive and
also a `click` or an empty string: `connector I "" %%{a}%% J  [T]` is printed
`connector I "" %%{a}%% J["T"]`. These spaces were kept as part of the name, so
that formatting could not change how mermaid.js reads it. But mermaid.js ignores
them, so they were only stray spaces. Now only the whitespace that mermaid.js
needs stays, such as one of the two spaces of `connector click F  ` before
another line.
