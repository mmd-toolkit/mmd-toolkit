---
"prettier-plugin-mmd": minor
---

Print a run of empty lines inside the `@{ … }` metadata of a `usecase` diagram
as one, and none after the `{` or before the `}`. Earlier versions changed only
the quotes and the spaces of the metadata, so a block could start or end with
empty lines. The other line breaks still stay, such as the one after a comma.
