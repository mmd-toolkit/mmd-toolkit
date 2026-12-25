---
"prettier-plugin-mmd": patch
---

Keep the quotes of a `flowchart`, `swimlane`, or `agentflow` link label that
touches an arrow where the statement is kept as written: `A -- "box"-->  B` in
such a statement was printed `A -- box-->  B`, which a `flowchart` draws with
the label `bo`, and now stays as written.
