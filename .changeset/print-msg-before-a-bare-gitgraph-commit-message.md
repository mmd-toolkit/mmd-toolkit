---
"prettier-plugin-mmd": minor
---

Print `msg:` before a `gitGraph` commit message written as a bare string:
`commit "fix login"` is printed `commit msg: "fix login"`. Earlier versions kept
the bare string as the author's way of writing it, so one message stood in two
forms, and a bare string beside `id:` could look like an id or a tag. Now the
keyword says what it is, and a line keeps its bare strings where adding `msg:`
would change which `;` Mermaid ignores.
