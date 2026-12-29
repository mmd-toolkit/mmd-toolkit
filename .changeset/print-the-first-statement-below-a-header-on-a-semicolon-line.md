---
"prettier-plugin-mmd": minor
---

Print the statements of an `architecture`, `cynefin`, `eventmodeling`,
`gitGraph`, `info`, `packet`, `pie`, `radar`, `railroad`, or `wardley` line that
holds `;` on lines of their own, also on the line of the header: `radar-beta`,
then `axis a["x;"] curve c {1}`, is printed with the `curve` on the next line.
Such a line stayed whole because a line break can change which `;` mermaid.js
ignores, which made every line with a `;` hard to read. A line now stays whole
where the break would change that, such as `complex "style:""#x;"`.
