---
"prettier-plugin-mmd": minor
---

Print a `%%` comment that follows U+2028 or U+2029 on a `#` comment line of a
`state` diagram on a line of its own where that cannot change what mermaid.js
reads: `# c`, U+2028, `%% c`, with `# d` on the next line, becomes three lines.
Earlier releases kept these lines as written so that no statement could leave
the `#` comment, but that left an invisible character where no statement
follows. They are now printed apart unless mermaid.js could read what follows
another way, such as a statement on the next line.
