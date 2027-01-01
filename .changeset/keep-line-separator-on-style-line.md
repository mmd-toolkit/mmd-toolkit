---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 in an `eventmodeling` or `treemap` statement where a
space in its place would remove a `;`: `tf 01 evt style`, U+2028, `":#x;"` was
printed with a space, and mermaid.js then read the data without its `;`.
