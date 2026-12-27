---
"prettier-plugin-mmd": patch
---

Fix `block` and `erDiagram` diagrams where formatting wrote a space for a U+2028
or U+2029 and lost a `;`: with `x["style:#x"] end`, U+2028, and `y["a;b"]`, the
label was drawn as `ab`, and the separator is now kept.
