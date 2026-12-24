---
"prettier-plugin-mmd": minor
---

Join the next line onto a closed directive that ends a line inside a statement:
`state D %%{init: {}}%%` with `{` on the next line becomes
`state D %%{init: {}}%% {`. Earlier versions kept that line break as they keep
one after a `%%` comment, which left a statement split over two lines although,
unlike a comment, a directive does not end the line it stands on. It is now
joined as a line break after a block comment is in Prettier, and the break stays
after a `%%` comment, around a directive on a line of its own, and where a
version of mermaid.js that counts rejects the joined line or draws it
differently.
