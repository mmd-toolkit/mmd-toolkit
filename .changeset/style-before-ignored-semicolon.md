---
"prettier-plugin-mmd": patch
---

Fix formatting that added a space after the `:` of a style on a line whose last
`;` stays, after which mermaid.js rejected the output or read the `;` into the
`accTitle:` or `accDescr:` that ends the line: `A-->click;style A fill:#f00;` in
a `flowchart`, `swimlane`, or `agentflow` diagram now keeps `fill:#f00`.
