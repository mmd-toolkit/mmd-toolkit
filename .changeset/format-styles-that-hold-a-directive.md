---
"prettier-plugin-mmd": minor
---

Format the styles of a statement that holds a directive, except in `treemap`:
`style A fill:red ,  %%{init: {}}%% stroke :blue` becomes
`style A fill: red, %%{init: {}}%% stroke: blue`. Since 0.6.0 one directive kept
every style of the statement as written, because the formatter did not read a
style without it, so the other styles were left unformatted. Styles are now read
without their directives, as mermaid.js reads them, and a statement with a
directive between a `,` and its `:` still stays as written.
