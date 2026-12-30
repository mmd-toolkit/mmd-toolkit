---
"prettier-plugin-mmd": minor
---

Print a `mindmap` text that holds a directive without quotes where a text
without one would lose them: `a["x%%{init: {}}%%y"]` is now
`a[x%%{init: {}}%%y]`. Earlier versions kept the quotes of every text with a
directive, since they took the braces of the directive for text that needs
quotes, which left quotes that other texts do not have. The quotes stay where
the text without the directives needs them, such as a text with a `)`.
