---
"prettier-plugin-mmd": minor
---

End the output with a line break also where the text ends right after a `%%{`
that is not closed. Nothing had been added there because mermaid.js reads the
line break as a part of the directive, but it draws the same with it. A text
that ends inside a string that is not closed still gets none.
