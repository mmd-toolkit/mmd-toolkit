---
"prettier-plugin-mmd": patch
---

Format a `usecase-beta` stereotype with a trailing `;` or `;;` in one pass, even
next to a closed directive, as in `<< x style:#a  ;  %%{x}%%>>` becoming
`<<x style:#a ;%%{x}%%>>`.
