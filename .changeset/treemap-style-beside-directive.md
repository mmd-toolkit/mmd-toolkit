---
"prettier-plugin-mmd": minor
---

Format the styles of a `treemap` `classDef` also where a directive stands on its
line: `classDef aa fill:red;%%{init: {}}%%` is printed
`classDef aa fill: red;%%{init: {}}%%`. Since 0.7.0, which began to format these
styles, such a style was kept as written, because a `;` on the line can change
how mermaid.js reads the spaces before a `#`, so the styles stayed unformatted
also on lines without a `#`. Now a style beside a directive is formatted, and it
stays as written only where that reading is at stake, as on a line with a `#`
and a `;` that stays, or where the directive is inside the style.
