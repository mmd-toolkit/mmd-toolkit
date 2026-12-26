---
"prettier-plugin-mmd": patch
---

Print the statements of a `flowchart` or `agentflow-beta` on lines of their own
after a node id that only ends in a reserved word, such as `a-click` or
`_click`: `A-->a-click; B;` is now printed as two lines instead of one.
