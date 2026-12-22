---
"prettier-plugin-mmd": minor
---

Format a `usecase` statement that holds a comment line after a U+2028 or U+2029,
where text follows on the next line, as the same statement without it. Earlier
releases kept the whole statement, and the whitespace before the comment line in
a stereotype, as written so that no text was exposed or reindented into another
value, which left a statement unformatted although mermaid.js removes that
whitespace and most of the statement is in no value. Now the comment line and
the text of the values that hold it still stay, and the rest is printed as
usual, with one space between a U+2028 or U+2029 in a stereotype and a `%%` that
directly follows it: `actor  A  <<x`, U+2028, `%% c`, a line break, and `y  >>`
is printed `actor A <<x`, U+2028, ` %% c`, a line break, and `y>>`.
