---
"prettier-plugin-mmd": minor
---

Print a value or a name of a `requirementDiagram` that holds a directive without
quotes where the rest is written without them: `text: "x%%{init: {}}%%y"`
becomes `text: x%%{init: {}}%%y`. Since 0.9.0 such a text kept its quotes, so
the same value came out in two forms depending on whether it held a directive,
which mermaid.js removes before it reads the value. Now it is printed without
them, while a name of a `style` or `class` statement such as `a%%{init: {}}%%b`
keeps them.
