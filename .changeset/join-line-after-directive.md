---
"prettier-plugin-mmd": minor
---

Join the next line onto a closed directive that ends a line inside a statement:
`state D %%{init: {}}%%` with `{` on the next line becomes
`state D %%{init: {}}%% {`. Earlier versions kept that line break as they keep
one after a `%%` comment, which left a statement split over two lines although,
unlike a comment, a directive does not end the line it stands on. The break now
stays only where it is needed, such as after a `%%` comment.
