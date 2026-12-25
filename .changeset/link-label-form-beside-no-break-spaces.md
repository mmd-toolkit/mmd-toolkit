---
"prettier-plugin-mmd": patch
---

Keep a swimlane link as written where a line break or a directive follows its
closing arrow, instead of printing text that mermaid.js rejects. Print a
swimlane or agentflow link label beside a no-break space in one format too:
`A -- a --> B` with one before `a` is printed `A -->|a| B` at once.
