---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs in a `venn` title where `fontFamily` or `themeCSS`
declares `white-space`, which draws them: with
`"fontFamily": "arial; white-space: pre"`, `title My    plan` stays instead of
becoming `title My plan`.
