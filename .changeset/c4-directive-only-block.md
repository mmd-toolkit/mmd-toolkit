---
"prettier-plugin-mmd": minor
---

Print no space inside the braces of a C4 `accDescr` block that holds only
directives: `accDescr { %%{init: {}}%% }` is printed
`accDescr {%%{init: {}}%%}`. Earlier versions kept the space written there so
that nothing around the directive moved, although it draws nothing and a block
comment is printed without it. It is now left out, and a line separator (U+2028)
beside the directive still stays.
