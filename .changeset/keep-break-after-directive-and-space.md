---
"prettier-plugin-mmd": patch
---

Format in one pass a line that a closed directive and a no-break space or a
similar character end, which a second formatting used to change: a
`sequenceDiagram` `accTitle:%%{x}%%` with such a character keeps the next line
apart, and a flowchart `accDescr:` with it joins the next line at once.
