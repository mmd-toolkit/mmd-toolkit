---
"prettier-plugin-mmd": minor
---

Print the `}` of an `accDescr` block that holds only directives, on the header
line of a `C4` diagram, on a line of its own where it follows a directive on a
later line: `%%{x}%% }` there becomes `%%{x}%%` with `}` on the next line.
Earlier versions kept the text of a block with a directive as written, so as not
to move a directive away from what it touches, which left this `}` behind one
while the `}` of other blocks stands on its own line. Only the `}` moves now,
and a block on one line stays on it.
