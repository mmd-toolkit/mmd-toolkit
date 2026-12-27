---
"prettier-plugin-mmd": patch
---

Fix a `sequence` diagram with `style:#x` taking two formattings to settle when
formatting moves it to a new line: `participant A;participant B as style:#x` now
prints `participant B as style: #x` at once, where 0.11.0 printed `style:#x`
first.
