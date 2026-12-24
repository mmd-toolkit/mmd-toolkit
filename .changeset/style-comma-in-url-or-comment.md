---
"prettier-plugin-mmd": patch
---

Keep the whitespace around a `,` as written inside `url(` and a comment of a
style, and in most diagram types inside a string: `style A fill:url(a,b)` was
printed `style A fill: url(a, b)` and is now printed `style A fill: url(a,b)`.
Version 0.6.0 (0.7.0 for `treemap`) began to print one space after each `,` of a
style, which also changed your addresses and strings. The `,` between two styles
still gets its space.
