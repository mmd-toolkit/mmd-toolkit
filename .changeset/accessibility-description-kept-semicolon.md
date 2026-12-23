---
"prettier-plugin-mmd": minor
---

Print the runs of spaces and tabs in an `accDescr:` line of a flowchart, a
swimlane diagram, or an agentflow diagram as one space also where the text holds
a `;`: `accDescr: a  b;c  d` becomes `accDescr: a b;c d`. Earlier versions kept
the spaces of this text where its line held a `;` that separates no statements,
because moving such a `;` can change what mermaid.js reads, so the text kept
runs that the same text without a `;` lost. Now the text is formatted where the
statement stands alone on its line, and stays as written after another
statement, as in `A; accDescr: a  b;c  d`.
