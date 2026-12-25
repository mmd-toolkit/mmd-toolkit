---
"prettier-plugin-mmd": patch
---

Keep a `swimlane` link in its written form before a line break or a run of
spaces that formatting preserves, as in `A -- a -->` with `B` on the next line,
previously printed as `A -->|a|` with `B` on the next line, which mermaid.js
rejects.
