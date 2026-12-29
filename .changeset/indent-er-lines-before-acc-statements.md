---
"prettier-plugin-mmd": minor
---

Indent an `erDiagram` line where another statement stands before an `accTitle`
or `accDescr`: `%%{init: {}}%% A accTitle:` above `direction LR` gets the
indentation of its block. 0.9.0 began to keep the indentation of such a line,
since an indented `accTitle` can turn its text into a direction statement, which
left these lines at the left edge. Now only a line that starts with `accTitle`
or `accDescr` keeps its indentation.
