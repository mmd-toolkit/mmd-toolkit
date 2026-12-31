---
"prettier-plugin-mmd": minor
---

Print a space for a U+2028 or U+2029 beside a directive in a `flowchart` line:
`A`, U+2028, `%%{init: {}}%% --> B` becomes `A %%{init: {}}%% --> B`. The
character was kept in every gap so that the lines mermaid.js reads stayed apart,
which left an invisible line break where nothing reads them; it now stays only
in a statement with `style` or `classDef` and `#`, or with `%%}%%`.
