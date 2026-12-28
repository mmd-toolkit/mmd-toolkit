---
"prettier-plugin-mmd": minor
---

Print a directive at an end of a `usecase` stereotype touching both sides of it:
`<< %%{x}%% s>>` becomes `<<%%{x}%%s>>`. Earlier versions kept a written space
there, although Mermaid drops it with the rest of the padding. A space stays
only where taking it out would change what Mermaid reads, such as in a
stereotype that ends with a `;` that Mermaid ignores.
