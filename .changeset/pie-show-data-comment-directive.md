---
"prettier-plugin-mmd": patch
---

Keep the `pie` statement written after `showData` on the header line where a
directive such as `%%{!x}%%` stands before `showData`: `title T` was moved to a
line of its own, which mermaid.js 10.9.8 then draws.
