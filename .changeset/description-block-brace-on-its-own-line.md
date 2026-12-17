---
"prettier-plugin-mmd": minor
---

Print a `{` that opens an `accDescr` block on a line of its own after a comment
or a directive at the level of that comment or directive, with the lines of the
block one level inside it and the `}` under the `{`, as in the first example.
Until now `architecture`, `cynefin`, `gitgraph`, `info`, `packet`, `pie`,
`radar`, `railroad`, `treeview`, and `wardley` (since 0.3.0), and `treemap`
(since 0.9.0), put the `{` and the `}` at the level of `accDescr`, among the
lines of the statements around them, as in the second example, and the other
diagram types, such as `flowchart` (since 0.3.0), put the lines of the block at
the level of the `{` and the `}` one level to its left, so that the closing line
did not stand under the line that opens the block. The new form keeps the whole
block, from the comment to the `}`, one level inside its keyword, and the
closing line under the line that opens it.

```mmd
architecture-beta
  accDescr
    %% c
    {
      a
    }
```

```mmd
architecture-beta
  accDescr
    %% c
  {
    a
  }
```
