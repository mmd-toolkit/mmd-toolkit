---
"prettier-plugin-mmd": minor
---

Format a line that holds a `;` and the word `style` or `classDef` in a Wardley
map, and any line with one of these words in a railroad diagram, as the same
line of the other diagram types: `A   ->   B;   my   style` is printed
`A -> B; my style`. Earlier versions kept such a line as written, because
mermaid.js may ignore a `;` on it and moved text could change which one, so a
label with the word `style` left the whole line unformatted. Now the spaces are
set, and what mermaid.js reads there is kept, such as whether a space stands
between a `:` and a later `#` in `style: #y;`.
