---
"prettier-plugin-mmd": patch
---

Align the body of a `state` note over lines that has a directive on its header
line, and drop the spaces after that directive: `note right of A %%{init: {}}%%`
keeps the space before the directive, and its body moves one level in.
