---
"prettier-plugin-mmd": minor
---

Print a directive that stands before the `}` of a class body on a line of its
own, one level inside the braces: `%%{init: {}}%% }` becomes the directive and
then `}` on the next line. Such a line had been kept as written, so the `}` did
not stand below the start of its class. Prettier puts a comment before the `}`
of a block on a line of its own in the same way.
