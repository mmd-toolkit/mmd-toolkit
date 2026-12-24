---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs after a `%%` that has a line to itself, in most
diagram types: such a line of a `gantt` chart is printed as `%%` alone. Earlier
versions kept them, at the end of a line where nobody sees them, since
mermaid.js removes a comment line only where something follows the `%%`. They
stay where mermaid.js would read the line otherwise, as in an ER diagram.
