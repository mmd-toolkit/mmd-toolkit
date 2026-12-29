---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a quoted attribute value of an HTML tag, so
that a link target or a tooltip is not changed: `<a href='/a   b'>` stays as
written instead of becoming `<a href='/a b'>`.
