---
"prettier-plugin-mmd": patch
---

Fix formatting that changed how a `sequenceDiagram` message, note, alias, block
label, box title, or link with `style` or `classDef` in its line is drawn:
`style->>B:a#x;` is now printed `style ->> B:a#x;`, not `style ->> B: a #x;`.
0.11.0 began to print one space before a comment that touches the text, so that
comments stood in one form, but on such a line a space, after the `:` or before
the `#`, can turn the comment into a character of the text. The spaces are now
left out where they would do that, and a comment such as the one in
`style:a#x-y;` still gets one.
