---
"prettier-plugin-mmd": patch
---

Fix formatting that changed how a diagram is drawn where its `themeCSS` declares
`white-space` without a selector: with `themeCSS: "white-space: pre;"`, the
`pie` line `title A  b` was printed `title A b` and now stays `title A  b`.
