---
"prettier-plugin-mmd": patch
---

Keep the quotes of an `agentflow` link label that holds `%%` and stays between
`|`: `A -->|"a%%.b"| B` was printed `A -->|a%%.b| B`, which mermaid.js rejects.
