---
"prettier-plugin-mmd": minor
---

Leave out the spaces and tabs after a `%%` that has a line to itself, as at the
end of other comments, so that a `%%` followed by a space is printed `%%`. They
stayed as written, since mermaid.js removes a comment line only where something
follows the `%%`, so the formatted text kept whitespace at the end of a line
that a reader cannot see and that changes nothing in most diagrams. Each such
line now loses it, and it still stays where mermaid.js would read the line of
`%%` alone otherwise, such as in an ER diagram or inside the braces of an
`accDescr {` block.
