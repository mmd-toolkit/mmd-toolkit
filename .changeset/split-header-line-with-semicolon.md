---
"prettier-plugin-mmd": minor
---

Print the statements written on the header line of a `sequence` diagram or an
`xychart` below the header where the line holds a `;`:
`xychart title "style:#c;d" line [1];` is now printed `xychart` and
`title "style:#c;d" line [1];` on two lines. They stayed on the header's line so
that moving them could not change which `;` mermaid.js ignores, which left them
unformatted beside the header although the header has no part in that. They now
stay there only where moving them would change it.
