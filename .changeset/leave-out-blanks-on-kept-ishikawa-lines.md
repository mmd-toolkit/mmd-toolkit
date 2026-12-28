---
"prettier-plugin-mmd": patch
---

Leave out the spaces and tabs at the end of an `ishikawa` node line that is
printed as written, such as one that a comment joins to the line before it: in
`R`, U+2028, `%% region`, and a line `A` followed by two spaces, those spaces
are left out.
