---
"prettier-plugin-mmd": minor
---

Print the empty lines inside the `@{ … }` metadata of a `usecase` diagram as
inside any block: a run of them becomes one empty line, and none stands after
the `{` or before the `}`, so two empty lines between `a: 1` and `b: 2` become
one. Earlier versions kept every one, because they changed only the quotes and
the spaces of the metadata and left its lines as written, so a block could start
or end with empty lines, although mermaid.js draws the same without them. The
other line breaks still stay, such as the one after a comma.
