---
"prettier-plugin-mmd": minor
---

Print one space after a `%%{...}%%` directive that starts a line and touches the
text after it, as `%%{init: {}}%%E --> F` becoming `%%{init: {}}%% E --> F`,
except where mermaid.js would reject the space or draw something else. The
whitespace there was printed as written, to keep the indentation that lines such
as `kanban` cards are read by, so a directive written against a text stayed
stuck to it and read as one word with it. Where the indentation counts, the
space is now a part of it and the rest stands before the directive, so a node
keeps its level, also with `useTabs`; a `treeView` diagram drawn with box
characters keeps the directive touching.
