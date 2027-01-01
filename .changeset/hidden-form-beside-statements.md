---
"prettier-plugin-mmd": minor
---

Print the statements beside a form that mermaid.js does not read as a directive,
such as `%%{!x}%%`, on lines of their own, as beside a directive, in
`architecture`, `cynefin`, `eventmodeling`, `info`, `packet`, `radar`,
`railroad`, and `wardley` diagrams: `cynefin-beta %%{!x}%% complex "a"` is now
printed on four lines. Earlier versions kept such a line together, since the
form takes the line break after it, but the statements then stayed crowded on a
line that a directive in the same place splits. The broken lines draw the same,
and a line that starts with such a form or holds a `;` still stays together.
