---
"prettier-plugin-mmd": patch
---

Print titles, accessibility lines, and other texts that hold a `;` which
mermaid.js ignores in the same way as the same text without that `;`: a run of
spaces is printed as one space where it is in a text without the `;`, and text
after the `;` is no longer kept as written.
