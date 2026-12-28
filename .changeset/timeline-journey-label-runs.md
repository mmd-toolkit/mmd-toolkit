---
"prettier-plugin-mmd": minor
---

Print the runs of whitespace in `journey` task names and in `timeline` periods
and events as one space: `alpha  beta :   e` becomes `alpha beta : e`. They were
printed as written because mermaid.js keeps them, which left whitespace that the
diagram does not show; now it is one space, and blanks that line colons up into
a column stay.
