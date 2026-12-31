---
"prettier-plugin-mmd": minor
---

Print a space for a U+2028 or U+2029 beside a directive in a `flowchart` line:
`A`, U+2028, `%%{init: {}}%% --> B` becomes `A %%{init: {}}%% --> B`. The
character was kept in every gap so that the lines mermaid.js reads stayed apart,
which left an invisible line break where nothing reads them; it now stays only
where a statement, or a diagram with statements that a `;` keeps on one line,
holds `style` or `classDef` and a `#`, or `%%}%%`.
