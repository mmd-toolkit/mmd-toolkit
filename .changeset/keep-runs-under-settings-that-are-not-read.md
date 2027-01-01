---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs, class lists, and colors as written where CSS that
`themeCSS` or `fontFamily` writes as a list reads them, or where mermaid.js may
read a setting that the formatter cannot, as from a frontmatter with a key
`[x]`: such a `gantt` `title My    plan` stays instead of becoming
`title My plan`, which drew fewer spaces.
