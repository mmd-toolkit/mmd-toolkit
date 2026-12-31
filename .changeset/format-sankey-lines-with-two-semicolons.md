---
"prettier-plugin-mmd": minor
---

Format a `sankey` line where the `;` that mermaid.js ignores stands next to
another `;`: `a , style:#x , 1;;` is now printed `a,style:#x,1;;`. Such a line
stayed as written because dropping a `;` would change what mermaid.js reads,
which left it unformatted although a `sankey` line keeps every `;`. It is now
formatted with both `;` kept.
