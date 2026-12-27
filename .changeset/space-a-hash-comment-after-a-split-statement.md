---
"prettier-plugin-mmd": patch
---

Fix a `sequence` diagram with `style:#x` after a `;` taking two formattings to
settle: `participant A;participant B as style:#x` now prints
`participant B as style: #x` at once, where 0.11.0 printed `style:#x` first.
