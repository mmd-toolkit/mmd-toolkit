---
"prettier-plugin-mmd": minor
---

Format the styles of an `erDiagram` also where a comment or a directive stands
before them, and those of a `treemap` where a directive or a U+2028 stands after
them: `style A %%{x}%% fill:red` becomes `style A %%{x}%% fill: red`. They had
been left as written: in an `erDiagram` because a comment or a directive was
taken as a reason to change nothing, and in a `treemap`, since 0.7.0, because a
`;` or a U+2028 there can change how mermaid.js reads the style. Styles of an
`erDiagram` with a comment or a directive among them still stay.
