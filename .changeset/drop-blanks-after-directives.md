---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs at the end of a title or accessibility line that
holds a directive, in the diagram types of the Langium grammar:
`title %%{x}%%  ` becomes `title %%{x}%%`. The earlier rule kept such a line as
written so that nothing around a directive moved, which left spaces at the end
of the line that no drawing shows. They are now removed, and the runs inside the
text still stay as written.
