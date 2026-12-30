---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a quoted attribute value of an HTML tag in a
`block` label, an `architecture` icon text, and a `sequence` text with a `$$…$$`
formula, so that a link target or a tooltip is not changed: `<a href='/a   b'>`
stays as written there instead of becoming `<a href='/a b'>`.
