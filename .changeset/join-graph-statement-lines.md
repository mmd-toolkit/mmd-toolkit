---
"prettier-plugin-mmd": minor
---

Print a `flowchart`, `swimlane`, or `agentflow` statement written over several
lines on one line: `A -->`, a line break, and `B` becomes `A --> B`. Earlier
versions kept its line breaks so as not to change how mermaid.js reads it, but
one statement could then be printed in many forms. Now a line break stays only
where one line would be read otherwise, such as beside a comment.
