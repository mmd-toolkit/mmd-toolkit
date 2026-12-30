---
"prettier-plugin-mmd": minor
---

Print a space for a U+2028 or U+2029 beside a directive in a `flowchart` line:
`A`, U+2028, `%%{init: {}}%% --> B` becomes `A %%{init: {}}%% --> B`. The
character stays in a statement with `style` or `classDef` and `#`.
