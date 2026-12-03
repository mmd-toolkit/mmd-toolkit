---
"prettier-plugin-mmd": patch
---

Print a use case `accTitle:` or `accDescr:` line, an ishikawa node, and a
treeView node that end with a directive over a line separator, such as `%%{x`,
U+2029, `y}%%`, the same in one formatting as in two. The spaces before the
directive become one space as before `%%{x}%%`, also where another directive
follows it: `accTitle: T`, a tab, that directive, and two spaces kept the tab
the first time, and is now printed `accTitle: T %%{x`, U+2029, `y}%%`.
