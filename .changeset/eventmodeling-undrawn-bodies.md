---
"prettier-plugin-mmd": minor
---

Indent the body of an `eventmodeling` note, and of a `data` block that no frame
reads, one level in and drop its trailing spaces and extra blank lines: a note
body `{`, `x`, `%% c`, `}` with `x` at column one becomes one indented by two
spaces. Earlier releases kept such a body as written where a later line had no
margin or the body held `<` or `&`, as they keep a body that a frame reads,
since a change there is drawn. mermaid.js draws nothing of these bodies, so they
are now indented like one another, a body that a frame reads is printed as
before, and a body whose indentation would change how it is read stays as
written.
