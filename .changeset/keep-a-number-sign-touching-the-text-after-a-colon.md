---
"prettier-plugin-mmd": patch
---

Fix formatting that changed how a `sequenceDiagram` message or alias is drawn:
`A->>B: style:a#x;` is now printed `A ->> B: style:a#x;`, not
`A ->> B: style:a #x;`.
