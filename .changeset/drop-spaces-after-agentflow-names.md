---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs that end a line after an `agentflow` `flow` or
`connector` name that holds a `click`, an empty string, or a directive: a line
that reads `connector I click F x ;` followed by two spaces is printed
`connector I click F x`.
