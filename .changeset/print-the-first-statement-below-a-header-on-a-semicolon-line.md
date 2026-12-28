---
"prettier-plugin-mmd": minor
---

Print the first statement after the header of an `architecture`, `cynefin`,
`eventmodeling`, `gitGraph`, `info`, `packet`, `pie`, `radar`, `railroad`, or
`wardley` diagram on a line of its own also where the line holds `;`:
`packet title a;` becomes `packet` and `title a;` on the next line. The
statement stayed on the header line because a line break can change which `;`
mermaid.js ignores, which left the header hard to see on any line with a `;`. It
now moves down, and stays in a few cases, such as after
`%%{%%{wrap}%%style:#k}%%`, where the break would change which `;` is ignored.
