---
"prettier-plugin-mmd": patch
---

Keep the quotes of a `flowchart`, `swimlane`, or `agentflow` link label that
stays between two arrows and touches one of them, where the statement is kept as
written: `A -- "box"-->  B` in such a statement was printed `A -- box-->  B`,
which a `flowchart` draws with the label `bo`, and now stays as written.
