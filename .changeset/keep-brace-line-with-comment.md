---
"prettier-plugin-mmd": patch
---

Keep the `{` of a C4 boundary on its own line when a comment follows it:
`Boundary(b, "B")` with `{ %% c` on the next line was printed on one line, which
mermaid.js rejects. The `{` of a state that a comment touches, as in `{%% c`,
now stays on its own line too, because mermaid.js 10.9.8 and 11.7.0 drew another
figure for the joined line.
