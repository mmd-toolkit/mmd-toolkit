---
"prettier-plugin-mmd": patch
---

Fix an `agentflow` text being rejected by mermaid.js after formatting, where a
`click` statement that holds an erased `click`, such as
`click A href click "/u"`, is followed by a line of only a directive, by a
statement, or by the `end` of a flow. The line `%%{init: {}}%%` was printed with
two spaces before it and is now printed at the first column. The space at the
end of the statement, or a line of only a `;` after it, which was dropped, is
now kept: `click A href click "/u" ;B` is printed with the space at the end of
the first line, and `B` on the next line.
