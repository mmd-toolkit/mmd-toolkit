---
"prettier-plugin-mmd": patch
---

Remove the spaces and tabs at the end of a directive line that follows a
trailing comment in a C4 diagram, where mermaid.js draws the same without them:
`%%{init: {}}%%` followed by spaces is printed as `%%{init: {}}%%`.
