---
"prettier-plugin-mmd": minor
---

In a state diagram, align a note body that holds a `;` one level inside the
note, as any other body: a line `x;y` indented by eight spaces under
`note right of A` is now indented by four. Earlier versions left such a body as
written and gave no reason, so it kept whatever margin was typed while other
bodies were aligned. Its lines are now aligned as theirs are, and mermaid.js
draws the same text.
