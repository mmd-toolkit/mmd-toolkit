---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs in an `accDescr` that holds a directive as one
space: `accDescr: Sales   report %%{init: {}}%%   by year` becomes
`accDescr: Sales report %%{init: {}}%% by year`. 0.6.0, which began to print
other runs as one space, kept these with every text that holds a directive, so a
description kept spacing that is read as one space. They are now one space,
since mermaid.js removes the directive before it reads the text, and a
description that holds a U+2028 or a U+2029 still keeps them.
