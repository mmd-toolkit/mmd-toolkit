---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs as one space in more texts that mermaid.js draws
the same: `commit tag: "release   one"` becomes `commit tag: "release one"`.
These are the titles of `eventmodeling`, `gitGraph` tags, `cynefin-beta` labels,
named C4 texts, `kanban` and `mindmap` classes, and texts that hold a `<`, a
`;`, or a directive. The runs had been kept as a part of the text, so the file
showed spaces that no drawing shows. They stay where the drawing shows them or
mermaid.js looks the text up, such as the `id` of a commit.
