---
"prettier-plugin-mmd": minor
---

Print a `kanban` label that holds a directive without quotes where a label
without one would lose them: `A["x%%{init: {}}%%y"]` is now
`A[x%%{init: {}}%%y]`. Earlier versions kept the quotes of every label with a
directive, since they took the braces of the directive for text that needs
quotes, which left quotes that other labels do not have. The quotes stay where
the text without the directives needs them, such as a text with a `)`.
