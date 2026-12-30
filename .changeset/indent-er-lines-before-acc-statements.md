---
"prettier-plugin-mmd": minor
---

Indent an `erDiagram` line that stays one line, since it holds a `;` or a `%%`,
where another statement stands before an `accTitle` or `accDescr`:
`%%{init: {}}%% A accTitle:` above `direction LR` gets the indentation of its
block. 0.9.0 began to keep the written indentation of such a line, since an
indented `accTitle` can turn its text into a direction statement, which left
these lines indented as they happened to be written. Now only a line that starts
with `accTitle` or `accDescr` keeps its indentation.
