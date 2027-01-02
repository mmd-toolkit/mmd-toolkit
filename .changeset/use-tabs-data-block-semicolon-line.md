---
"prettier-plugin-mmd": patch
---

Fix a statement with a data block of several lines on a line that holds a `;`
changing on a second formatting with `useTabs`. It now keeps the indentation
written at the start of its line: `participant A@{`, written after two spaces
and followed by `style} as x:a# y;`, keeps them instead of getting a tab the
second time.
