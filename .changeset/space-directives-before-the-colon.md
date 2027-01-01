---
"prettier-plugin-mmd": minor
---

Print one space before a directive that stands between `accTitle` or `accDescr`
and its `:` or `{`, in every diagram type but `eventmodeling`:
`accDescr%%{init: {}}%%: text` is now printed `accDescr %%{init: {}}%%: text`.
Earlier versions printed no space there in most diagram types, since none stands
before a `:`, which stuck the directive to the keyword, and a block with braces
came out with the space in some diagrams and without it in others. The space now
stands before the directive only, so that the `:` still follows without one.
