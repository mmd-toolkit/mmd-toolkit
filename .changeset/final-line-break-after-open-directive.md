---
"prettier-plugin-mmd": minor
---

End the output with a line break also where the text ends right after a `%%{`
that is not closed: `pie`, a line break, and `%%{init: {` with nothing after it
is now printed with a line break at the end. Until now nothing was added there,
because mermaid.js reads such a directive to the end of the text and the line
break would become part of it, which left a file without the final line break
that every other file gets. The line break changes nothing in the drawing, and a
text that ends inside a string that is not closed still gets none, since the
line break would become part of the string.
