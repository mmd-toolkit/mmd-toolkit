---
"prettier-plugin-mmd": minor
---

Print one space after a `%%{...}%%` directive that starts a line and touches the
text after it: `%%{init: {}}%%E --> F` becomes `%%{init: {}}%% E --> F`. Where
the indentation of a line counts, as on a `kanban` board, this space is part of
the indentation and the rest of it stands before the directive, so the
whitespace after the directive is one space there too, also with `useTabs`.
