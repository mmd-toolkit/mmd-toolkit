---
"prettier-plugin-mmd": patch
---

Fix a `sequence` diagram with `style` and `:#` taking two formattings to settle
when formatting starts a new line before the `:#`, after a `;` or at the `}` of
a data block: `participant A;participant B as style:#x` now prints
`participant B as style: #x` at once, where 0.11.0 printed `style:#x` first.
