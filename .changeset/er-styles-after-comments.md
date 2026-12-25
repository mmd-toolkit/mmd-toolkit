---
"prettier-plugin-mmd": minor
---

Format styles also where a comment or a directive stands before them in an
`erDiagram`, where a directive or a U+2028 stands after them in a `treemap`, or
where a comment line or a directive breaks them over lines in a `state` or
`block` diagram: `style A %%{x}%% fill:red` becomes `style A %%{x}%% fill: red`.
Earlier versions left these as written (since 0.6.0 for `state` and `block`,
0.7.0 for `treemap`), because formatting them can change what mermaid.js reads.
An ER style with a comment or a directive among its values, and a statement that
keeps a `;` on a line, still stay.
