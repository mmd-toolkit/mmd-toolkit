---
"prettier-plugin-mmd": minor
---

Print one space before the `{` of an entity in an `erDiagram` also on a line
that a comment after U+2028 or U+2029 joins with the next one: after `A`, a
U+2028, and `%% c`, `Bar B  {` becomes `Bar B {`. Earlier versions kept such a
line as written, since moving its text can change how it is read, which left
this block spaced unlike the others. Now only the text before the gap stays as
written.
