---
"prettier-plugin-mmd": minor
---

Print a `gitGraph` header without its `:` where a comment follows an unclosed
directive: `gitGraph:%%{x` above the line `%% note` is printed `gitGraph%%{x`.
Earlier versions kept that `:` wherever a line follows such a directive, as
removing it can join a statement to `gitGraph`, so a header kept a colon that
does nothing. Before a comment nothing joins, so it goes now, and it stays
before a statement.
