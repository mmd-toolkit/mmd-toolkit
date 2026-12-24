---
"prettier-plugin-mmd": minor
---

Leave out all the whitespace after a directive that is not closed and has no
argument: `A` and `%%{unfinished`, followed by a U+2028 or a no-break space, end
with `%%{unfinished`. Only the spaces and tabs were left out, and on the line of
a `kanban` column not even those, although mermaid.js removes all of it with the
directive, so characters that nobody sees stayed at the end of the line.
