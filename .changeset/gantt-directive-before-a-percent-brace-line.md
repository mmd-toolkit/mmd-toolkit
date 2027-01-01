---
"prettier-plugin-mmd": patch
---

Keep a directive against the word before it in a `gantt` chart where a line such
as `%%{!y}%%` follows: `gantt%%{x}%%` before that line was printed
`gantt %%{x}%%`, which mermaid.js rejects, and now stays `gantt%%{x}%%`.
