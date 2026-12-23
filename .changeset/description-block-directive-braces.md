---
"prettier-plugin-mmd": minor
---

Print no space inside the braces of an `accDescr { … }` block written on one
line that holds only directives, and one space between two directives:
`accDescr {%%{init: {}}%% }` becomes `accDescr {%%{init: {}}%%}`. 0.6.0 began to
print a space before the directive and none after it, as between two parts of a
line, which left the braces with a space on one side only:
`accDescr { %%{init: {}}%%}`. The braces now touch what they hold, as Prettier
prints braces that hold only a comment.
