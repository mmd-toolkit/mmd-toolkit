---
"prettier-plugin-mmd": minor
---

Format a line of a Wardley map or a railroad diagram that holds a `;` and the
word `style` or `classDef`: `A   ->   B;   my   style` becomes
`A -> B; my style`. Earlier versions kept such a line as written because
mermaid.js may ignore a `;` on it, so a label with the word `style` left the
whole line unformatted. What mermaid.js reads there stays the same.
