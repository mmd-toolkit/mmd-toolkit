---
"prettier-plugin-mmd": minor
---

Format an `agentflow` line that ends in a `%%` comment holding a `;`, with a
space before the comment: `A[style:]-->B %% #x;` is now printed
`A[style:] --> B %% #x;`. The whole line was kept as written so that no space
came between a `:` and a `#` of the comment, which left its arrow unspaced
although the space before the comment already parts the two. The line is now
spaced like any other, and a line whose comment touches the statement is still
kept.
