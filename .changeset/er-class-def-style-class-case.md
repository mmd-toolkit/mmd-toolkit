---
"prettier-plugin-mmd": minor
---

Print `CLASSDEF`, `STYLE`, and `CLASS` in an `erDiagram` as `classDef`, `style`,
and `class`: `CLASSDEF c fill:red` becomes `classDef c fill: red`. Earlier
versions kept their case everywhere, because in a line such as
`STYLE A fill:#f00;` another case changes how mermaid.js reads the `;`, and
because old versions read these words as names of entities, so one diagram could
hold them in two cases. They now have one case where every version draws the
same, and stay as written elsewhere, for example `CLASSDEF` in a diagram that
holds a `#`.
