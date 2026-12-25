---
"prettier-plugin-mmd": minor
---

Indent directives with the statements in more places: after a trailing comment
in `classDiagram` and C4 diagrams, and the lines of a multi-line directive that
all start with `*`, as ` * a` under `  %%{x`. Earlier versions kept them as
written, so they stayed behind while the statements around them moved.
