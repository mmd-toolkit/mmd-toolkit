---
"prettier-plugin-mmd": minor
---

Print the lines of a directive that all start with `*` one level inside the line
that holds `%%{`: ` * a` under `  %%{x` becomes `    * a`. Directives were kept
as written so that their text did not change, but these lines then stayed behind
while the statements around them moved. Only the leading spaces and tabs change
now, and a directive with any other line stays as written.
