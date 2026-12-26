---
"prettier-plugin-mmd": patch
---

Fix `railroad` comments and headers that changed on a second formatting: `style`
followed on the next line by `=terminal(/*v*/": #");` becomes
`style = terminal(/*v*/ ": #");` in one pass, and comments beside expanded calls
reach their final lines at once.
