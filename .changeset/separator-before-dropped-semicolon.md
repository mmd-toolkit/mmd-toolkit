---
"prettier-plugin-mmd": patch
---

Fix a U+2028 or U+2029 line separator that a second formatting changed at the
start of a title or accessibility text with a `;` that the first one removes: in
a `quadrantChart`, `title `, U+2029, and `style:#x;` is now printed
`title style:#x` at once.
