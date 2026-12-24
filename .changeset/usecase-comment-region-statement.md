---
"prettier-plugin-mmd": minor
---

Format a `usecase` statement that holds a comment line after a U+2028 or U+2029.
Earlier versions kept the whole statement so that no text moved into a label or
out of it, which left its keyword and its name unformatted too. The comment line
and the text of the label that holds it still stay as written.
