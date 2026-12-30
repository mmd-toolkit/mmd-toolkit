---
"prettier-plugin-mmd": minor
---

Print the braces of an `accDescr` block with text over lines on lines of their
own: `accDescr {first` with `second}` on the next line becomes `accDescr {`,
`first`, `second`, and `}` on four lines. 0.11.1 left each brace beside the text
it was written with and only tidied the spaces between them, which could hide
where the description starts and ends. The braces now show both, and stay where
moving them would change the diagram, such as before a text that starts with
`%%`.
