---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` flow names on a line that a directive that is not closed
joins to the next, or that ends in a no-break space after a `classDef` or
`linkStyle` style, so that the line is printed as written: with `%%{x A` at the
end of the line before, `flow F%%{s}%%G  ; B` was printed `flow F%%{s}%%G; B`.
