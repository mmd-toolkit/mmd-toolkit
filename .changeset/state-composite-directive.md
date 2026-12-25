---
"prettier-plugin-mmd": patch
---

Format a `stateDiagram` composite state in one run where a directive ends the
line of its name: `state X %%{x}%%`, a line that holds only U+2028, and `{ Y }`
are now printed as `state X %%{x}%% {` at the first formatting, not the second.
