---
"prettier-plugin-mmd": minor
---

Print one space between two directives that touch, where mermaid.js draws the
same with it, except in a `treeView` diagram: `A --> B%%{wrap}%%%%{wrap}%%`
becomes `A --> B %%{wrap}%% %%{wrap}%%`. Earlier releases kept them touching,
since whether anything stands between two units can change what mermaid.js
reads. That left two directives run together where two comments are a space
apart, so they are now spaced as comments are.
