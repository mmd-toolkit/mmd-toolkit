---
"prettier-plugin-mmd": minor
---

Print one space between the colon of a `gitGraph` option and a yaml block or
directive that Mermaid does not read: `commit id:%%{!}%%` is printed
`commit id: %%{!}%%`. Earlier versions kept the two touching, since Mermaid
reads nothing in such a block, so the same colon had a space before a value and
none before a block. Now it takes the space of a value, and the block stays as
written.
