---
"prettier-plugin-mmd": minor
---

Print a directive between the `@` and the `{` of a JSON table in a `usecase`
diagram touching both: `json A @ %%{x}%% {"a":1}` becomes
`json A @%%{x}%%{ "a":1 }`. Earlier versions left the spaces there as written,
although they are not drawn. Only the whitespace beside the directive goes, and
the directive itself stays as written.
