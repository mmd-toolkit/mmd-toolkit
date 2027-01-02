---
"prettier-plugin-mmd": minor
---

Print one space after a `%%{...}%%` directive that starts a line and touches the
text after it, as `%%{init: {}}%%E --> F` becoming `%%{init: {}}%% E --> F`,
except where mermaid.js would reject the space or draw something else. Such a
touching directive stayed stuck to the text and read as one word with it, to
keep the indentation that lines such as `kanban` cards are read by. Where the
indentation counts, the space is now a part of it and the rest stands before the
directive, so a node keeps its level, also with `useTabs`; a `treeView` diagram
drawn with box characters takes the space on its first row only, where the
figure stays the same.
