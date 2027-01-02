---
"prettier-plugin-mmd": minor
---

Format the statements on a `sequence` diagram line whose `;` have to stay
together: `A->>B: a  style:#b;;` becomes `A ->> B: a style:#b;;`. Such a line
was printed as written, because dropping one of its `;` or splitting it can
change how mermaid.js reads it, which left its statements unformatted. It still
keeps each `;` and statement on the line, and now formats the spacing that does
not change that reading.
