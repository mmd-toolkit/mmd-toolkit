---
"prettier-plugin-mmd": minor
---

Print the quotes of names and labels of `usecase` diagrams by the same rules on
a line that holds a `;`: `"Other" -- a;b --> "Third"` becomes
`Other -- "a;b" --> Third`. 0.8.0 began to print these quotes in one form but
kept those on a line with a `;`, because such a line was printed as a whole, so
one diagram could write the same name in two ways. A `;` ends no statement in
this diagram type, so only the quotes change, and a name that needs its quotes,
such as `"x;y"`, keeps them.
