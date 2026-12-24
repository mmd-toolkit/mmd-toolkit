---
"prettier-plugin-mmd": minor
---

Print a class of a `kanban` card that holds only whitespace as one space also
where that whitespace is a no-break space: `:::` followed by a no-break space
becomes `:::` followed by a space. Version 0.6.0 made spaces and tabs one space
there and left any other whitespace as written, so two lines that look and draw
the same were printed in two forms. Whitespace of that kind beside a word, such
as a no-break space before `hot`, still stays.
