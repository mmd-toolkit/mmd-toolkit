---
"prettier-plugin-mmd": minor
---

Print one space between `title` and a directive that touches it in `sequence`,
`venn`, and `c4` diagrams too: `title%%{init: {}}%% T` becomes
`title %%{init: {}}%% T`. The line was left as written so that mermaid.js would
not read a space at the start of the title, but no figure shows that space, and
the line looked unlike the same line in a `gantt` diagram. The directive now
takes the space as there, and where `white-space` is declared for the title, the
space moves before the directive so that nothing more is drawn.
