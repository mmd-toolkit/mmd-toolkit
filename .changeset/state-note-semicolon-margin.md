---
"prettier-plugin-mmd": minor
---

In a state diagram, align a note body of one line that holds a `;` one level
inside the note, as any other body: a line `x;y` indented by eight spaces under
`note right of A` is now indented one level inside the note. Earlier versions
left every body with a `;` as written, whatever its number of lines: aligning
the lines of a body of several lines changes what 10.9.8 draws, but a body of
one line is drawn the same with either margin. A body of several lines with a
`;` still stays as written.
