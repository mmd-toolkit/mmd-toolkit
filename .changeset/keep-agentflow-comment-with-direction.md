---
"prettier-plugin-mmd": patch
---

Fix an agentflow label such as `A[x`, U+2028, `%% direction LR`, a line break,
and `]`: print the line or its statement as written instead of printing the
character as a space, which made mermaid.js reject the text or read a direction
from it.
