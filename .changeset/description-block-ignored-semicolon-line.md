---
"prettier-plugin-mmd": patch
---

Keep formatting from adding a `;` to an `accDescr` text: after
`participant Z@{ "style": "x:#y" };` on a `sequence` line, `accDescr {a;` stays
on that line, where it moved down and the description read `a;`.
