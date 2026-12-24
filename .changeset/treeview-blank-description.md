---
"prettier-plugin-mmd": minor
---

Leave out a description of spaces and tabs only in a `treeView-beta` diagram:
`R ##   ` becomes `R ##`. Earlier versions kept those spaces as the text of the
description, which left whitespace at the end of the line that nothing shows.
mermaid.js trims them, so the figure stays the same, and a description that
holds any other character keeps its text.
