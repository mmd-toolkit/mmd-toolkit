---
"prettier-plugin-mmd": minor
---

Print one space between `title`, or `accDescription` in `c4`, and a directive
that touches it in `sequence`, `venn`, and `c4` diagrams too:
`title%%{init: {}}%% T` becomes `title %%{init: {}}%% T`. The directive was left
touching the keyword so that mermaid.js would not read a space at the start of
the text, although no drawing shows that space. Where `white-space` is declared
for a title, the space now moves before the directive, so that nothing more is
drawn.
