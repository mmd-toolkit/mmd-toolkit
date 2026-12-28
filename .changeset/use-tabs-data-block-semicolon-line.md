---
"prettier-plugin-mmd": patch
---

Fix a statement with a data block of several lines on a line that holds a `;`
changing on a second formatting with `useTabs`. It now keeps the indentation
written at the start of its line.
