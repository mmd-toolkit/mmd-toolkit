---
"prettier-plugin-mmd": minor
---

Print a `{` that opens an `accDescr` block on a line of its own after a comment
or a directive at the level of that comment or directive, with the lines of the
block one level inside it and the `}` under the `{`: the first example is
written, the second was printed until now, and the third is printed from now on.
Until now `architecture`, `cynefin`, `gitgraph`, `info`, `packet`, `pie`,
`radar`, `railroad`, `treeview`, and `wardley` (since 0.3.0), and `treemap`
(since 0.9.0), put the `{` and the `}` at the level of `accDescr`, so that the
braces stay with their statement, and the other diagram types, such as
`flowchart` (since 0.3.0), put the lines of the block at the level of the `{`,
which left the `{` to the left of the comment above it, or a closing line that
did not stand under the line that opens the block. The new form keeps the whole
block inside its keyword, except in the box reading of `treeview`, where the
braces stay at the level of `accDescr` and the lines of text keep their columns.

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

```mmd
architecture-beta
  accDescr
    %% c
    {
      a
    }
```
