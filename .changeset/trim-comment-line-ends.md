---
"prettier-plugin-mmd": minor
---

Remove the spaces and tabs at the end of a line that ends with a comment:
`%% note` followed by spaces is printed as `%% note`. Until now the formatter
kept them as part of the text of the comment, so a formatted file still ended
lines with spaces that Prettier removes after a comment in every other language.
The new rule drops them and keeps the rest of the comment as written; a `%%`
that only spaces follow keeps them, since mermaid.js does not remove a line that
holds a `%%` alone.
