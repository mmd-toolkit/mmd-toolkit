---
"prettier-plugin-mmd": patch
---

Fix an `agentflow` text being rejected by mermaid.js after formatting, where a
`click` statement that holds an erased `click`, such as
`click A href click "/u"`, is followed by a line of only a directive or an empty
description block (`accDescr {}`), a line of two directives with a space or a
`;` between them, a statement, or the `end` of a flow. The directive or the
block is now printed at the first column (two directives with a space between
them stay indented, and with a `;` between them the first is printed at the
first column and the second on the next line), and what the formatter dropped
before, the space at the end of the statement, a `;` at the start of the next
line, or an empty line before an `end`, is kept: `click A href click "/u" ;B` is
printed with the space at the end of the first line and `B` on the next line.
