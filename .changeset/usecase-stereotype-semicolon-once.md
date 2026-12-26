---
"prettier-plugin-mmd": patch
---

Print a `usecase-beta` stereotype with whitespace around a `;` or `;;` at its
end in its final form at once, also next to a closed directive:
`<< x style:#a  ;  %%{x}%%>>` becomes `<<x style:#a ;%%{x}%%>>`.
