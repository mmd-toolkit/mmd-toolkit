---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs, class lists, and colors as written where a
`themeCSS` list of a directive leaves items of a list in the frontmatter that
read them: over a frontmatter list whose second item sets `white-space: pre`, a
one-item list of a directive no longer lets `title My    plan` be printed
`title My plan`.
