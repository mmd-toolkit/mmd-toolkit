---
"prettier-plugin-mmd": minor
---

Drop a `;` that draws nothing in a `flowchart`, `swimlane`, or `agentflow`
diagram and format its line like any other: `B --> C ; %%{init: {}}%%` is now
printed `B --> C %%{init: {}}%%`, and `A[style:#x];;` is printed `A[style:#x]`.
The formatter kept such a `;` so that whitespace before a directive did not
become part of the statement and so that mermaid.js ignored the same `;`, but it
also kept it where the text draws the same without it. It now keeps it only
where dropping it could change what is drawn or printed, such as after a `click`
statement.
