---
"prettier-plugin-mmd": patch
---

Print a use case `accTitle:` or `accDescr:` line, an ishikawa node, and a
treeView node whose last directive holds a U+2028 or U+2029 and is closed by
`}%%` the same in one formatting as in two. `accTitle: T`, a tab, `%%{x`,
U+2029, `y}%%`, and two spaces kept the tab the first time and printed one space
the second time.
