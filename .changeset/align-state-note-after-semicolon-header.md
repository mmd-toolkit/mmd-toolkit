---
"prettier-plugin-mmd": minor
---

Align the body of a `state` note whose header line holds a `;` that is not the
start of its text: after `note right of A;`, a body line written with eight
spaces now stands one level inside the note. A `;` on that line had kept the
body as written since 0.3.0, since one after a space, as in `note right of A ;`,
starts the text; but one that touches the id or that mermaid.js ignores starts
none, so equal notes were indented differently. Now such a `;` keeps a body as
written only where it starts the text on the header line.
