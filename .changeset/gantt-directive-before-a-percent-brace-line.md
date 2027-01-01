---
"prettier-plugin-mmd": patch
---

Keep a directive against what precedes it in a `gantt` chart where a line such
as `%%{!y}%%` follows and a space would make mermaid.js reject the chart:
`gantt%%{x}%%` before that line was printed `gantt %%{x}%%`, and now stays
`gantt%%{x}%%`.
