---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs at the end of a title or accessibility line that
holds a directive, in the diagram types of the Langium grammar, and of a title
line only in an event modeling diagram: `title %%{x}%%  ` becomes
`title %%{x}%%`. Earlier versions kept them where the line has no text but the
directive or has text after it, and in an event modeling diagram after its text
too, so that nothing around a directive moved, which left spaces that no drawing
shows. They are now removed, and the runs inside the text still stay as written.
