---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs, class lists, and colors as written where a
`themeCSS` list reads them, and keep runs of spaces and tabs where the formatter
cannot read the frontmatter, as with a key `[x]`: under
`themeCSS: ["* { white-space: pre }"]`, a `gantt` `title My    plan` stays
instead of becoming `title My plan`.
