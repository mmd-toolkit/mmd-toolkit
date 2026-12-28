---
"prettier-plugin-mmd": patch
---

Keep an `agentflow-beta` or `eventmodeling` diagram that is at, or would grow
to, 50,000 characters exactly as written, so that formatting no longer makes
mermaid.js drop a comment-looking line of a text: `B -->|yy| C` was printed
`B -- yy --> C` there, which made the text longer.
