---
"prettier-plugin-mmd": minor
---

Print the entries of a `@{ ... }` block as `key: value`, with no space before
the colon, one space after each comma of a one-line block, and no spaces at the
ends of its lines: `A@{ shape : circle  , label: A }` becomes
`A@{ shape: circle, label: A }`. The inside of a block was left as written so
that formatting could not change its values, so the same block written with
other spacing stayed different. Only whitespace that is no part of a key or a
value changes now, and a block that the formatter cannot tell that for, such as
one with a value written with `|`, is still left as written inside.
