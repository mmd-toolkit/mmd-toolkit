---
"prettier-plugin-mmd": minor
---

Indent the text of a `venn` title that stands on the line after `title;`, where
a `style` line makes mermaid.js ignore the `;`: the `T` under
`set "style:#x" title;` is printed one level deeper. Earlier versions left it as
written because the spaces before it become part of the title, so it did not
line up; those spaces are not drawn, and the line is still left as written where
CSS such as `white-space: pre` would show them.
