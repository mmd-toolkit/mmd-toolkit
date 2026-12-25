---
"prettier-plugin-mmd": patch
---

Fix formatting that added a space after the `:` of a style on a line whose last
`;` stays, which made mermaid.js reject the output:
`A-->click;style A fill:#f00;` in a `flowchart`, `swimlane`, or `agentflow`
diagram now keeps `fill:#f00`.
