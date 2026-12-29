---
"prettier-plugin-mmd": minor
---

Print a `gitGraph` header without its `:` where a comment follows an unclosed
directive: `gitGraph:%%{x y` above the lines `%% note` and `commit` is printed
`gitGraph%%{x y`. Earlier versions kept that `:` wherever a line follows such a
directive, as removing it can join a statement to `gitGraph`, so a header kept a
colon that does nothing. Before a comment nothing joins, so it goes now, and it
stays before a statement.
