---
"prettier-plugin-mmd": minor
---

Print the lines of a directive that all start with `*` one level inside the line
that holds `%%{`, keeping their depth relative to each other: ` * a` under an
indented `  %%{x` becomes `    * a`. Directives were kept as written, so that
their text did not change, but such lines then stayed at their source columns
while the statements around them moved. Only the spaces at the start of those
lines and before the `}%%` change, and a directive with any other line stays as
written.
