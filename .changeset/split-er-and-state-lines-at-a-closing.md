---
"prettier-plugin-mmd": minor
---

Print the `}` or `end` that closes a block of an `erDiagram` or a
`stateDiagram`, and the statement after it, on lines of their own also on a line
with a `;`: `state D { E; } F` is printed with `}` and `F` on two lines. Such a
line was kept together because moving text can change which `;` mermaid.js
ignores, which also held the `}` back where there is no `;` that it can ignore.
A line where there is one, as with `style:#x;`, still keeps them together.
