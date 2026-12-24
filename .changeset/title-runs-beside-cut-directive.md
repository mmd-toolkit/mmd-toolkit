---
"prettier-plugin-mmd": minor
---

In a `title` line with a directive that a U+2028 or a U+2029 cuts, print each
run of spaces and tabs outside the directive as one space, and none at the end
of the line: `title T  %%{init: {`, U+2028, `}}%%` gets one space before the
directive. Earlier versions kept it as written, as part of the directive stays
in the title, but the figure draws a run of spaces as one.
