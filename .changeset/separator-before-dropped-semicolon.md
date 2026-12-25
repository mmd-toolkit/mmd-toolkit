---
"prettier-plugin-mmd": patch
---

Fix a U+2028 or U+2029 line separator that a second formatting changed on a line
that starts with `title`, `accTitle:`, or `accDescr:` and loses its `;` in the
first one: in a `quadrantChart`, `title `, U+2029, and `style:#x;` is now
printed `title style:#x` at once.
