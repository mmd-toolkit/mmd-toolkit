---
"prettier-plugin-mmd": patch
---

Fix the indentation of a `treemap` or `treeView` `accDescr` block whose `{` line
starts with a directive: its `}` stands under that line, with the text one level
further in. For example, under `  %%{init: {}}%% {` the `}` was printed at the
start of the line and is now indented by two spaces.
