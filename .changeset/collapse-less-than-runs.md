---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs as one space in more texts that mermaid.js draws
the same, such as `gitGraph` tags, `cynefin-beta` labels, named C4 texts,
`kanban` and `mindmap` icons and classes, `eventmodeling` titles and `accDescr:`
lines, `box` texts after some colors, the text after a quoted string in a style
or after a `%%{ … }%%` that is no directive, `ishikawa` lines with a directive,
titles and `sequenceDiagram` texts with a `<`, and title and accessibility lines
that hold a `;`, start with a directive, or have one cut by a U+2028 or U+2029:
`commit tag: "release   one"` becomes `commit tag: "release one"`. Earlier
versions kept them as a part of the text (since 0.6.0 for a `<`), though the
drawing does not show them. They still stay where it does.
