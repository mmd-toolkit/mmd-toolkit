---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs as one space in more texts that mermaid.js draws
the same: `commit tag: "release   one"` becomes `commit tag: "release one"`.
This covers `eventmodeling` titles and `accDescr:` lines (whose end spaces go
too), `gitGraph` tags, `cynefin-beta` labels, named C4 texts, `kanban` and
`mindmap` icons and classes, titles and `sequenceDiagram` texts with a `<`,
title and accessibility lines that hold a `;` or start with a directive, the run
after a quoted string in a style, and the run after a `%%{ … }%%` that is no
directive. The runs had been kept as a part of the text (since 0.6.0 for a `<`),
and still stay where the drawing shows them.
