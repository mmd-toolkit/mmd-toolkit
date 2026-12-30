---
"prettier-plugin-mmd": minor
---

Print a one-line JSON table of a `usecase` diagram with one space inside each
brace: `json A @{"a":1}` becomes `json A @{ "a":1 }`. Earlier versions left the
inside of the braces as written because they belong to the JSON, but Prettier
prints a JSON object on one line with these spaces, and they change nothing that
is drawn. Only the space beside each outer brace changes, and the rest of the
JSON, such as `"a":1`, stays as written.
