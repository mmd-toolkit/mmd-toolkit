---
"prettier-plugin-mmd": minor
---

End a kanban board and an ishikawa diagram with one line break after a final
comment: blank lines after a last line of `%%` alone are dropped, and in a
kanban board lines that hold only whitespace, U+2028 and U+2029 included, too.
Earlier versions kept that gap as written, as they keep it between two
statements, but at the end nothing follows that it could indent, and the text
ended with blank lines that draw nothing.
