---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 between two statements of a `flowchart`,
`swimlane-beta`, or `agentflow-beta` line where a space would turn the whole
line into a direction: `B-->click;`, U+2028, `direction TB` was printed as
`B --> click; direction TB`, which mermaid.js reads without the link, and is now
printed as `B --> click;`, U+2028, `direction TB`.
