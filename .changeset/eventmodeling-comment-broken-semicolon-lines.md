---
"prettier-plugin-mmd": minor
---

Indent the later lines of an `eventmodeling` statement whose line breaks
comments keep: `tf 01 evt /*style:*/` with `/*#x;*/ Alpha` below it now has the
second line one level deeper. It kept the written indentation so that joining
the lines could not change which `;` mermaid.js ignores, although lines that
comments keep apart are never joined. A statement with a line break that can be
joined still keeps the written indentation.
