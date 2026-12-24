---
"prettier-plugin-mmd": minor
---

Print a `{` of an `accDescr` block that stands on its own line after a comment
or a directive at the level of that comment or directive, with the block one
level inside it. Since 0.3.0 (0.9.0 for `treemap`) the `{` stood to the left of
the comment above it, or the closing line did not stand under the `{`. The whole
block now stands inside its keyword:

```mmd
architecture-beta
  accDescr
    %% c
    {
      a
    }
```
