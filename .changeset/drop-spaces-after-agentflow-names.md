---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs that end a line after an `agentflow` `flow` or
`connector` name that holds a `click`, an empty string, or a directive, and
those before the title or data block after a name that holds a directive:
`connector I "" %%{a}%% J  [T]` is printed `connector I "" %%{a}%% J["T"]`.
