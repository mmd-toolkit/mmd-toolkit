---
"prettier-plugin-mmd": patch
---

Keep a line break beside a U+2028 or U+2029 where joining the lines would remove
a `;`: `x-axis "style"`, U+2028, a line break, and `[":#x;"]` was printed on one
line, and mermaid.js then read the label without its `;`.
