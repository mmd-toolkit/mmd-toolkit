---
"prettier-plugin-mmd": minor
---

Format the styles of an `erDiagram` also where a comment or a directive stands
before them, and those of a `treemap` where a directive or a U+2028 stands after
them: `style A %%{x}%% fill:red` becomes `style A %%{x}%% fill: red`. They had
been left as written because a comment or a directive was taken as a reason to
change nothing, so one style came out in two forms. Styles of an `erDiagram`
with a comment or a directive among them still stay as written.
