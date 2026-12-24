---
"prettier-plugin-mmd": minor
---

Print a directive that stands before the `}` of a class body on a line of its
own, one level inside the braces, as Prettier prints a comment before the `}` of
a block: `%%{init: {}}%% }` becomes the directive and then `}` on the next line.
Earlier versions kept such a line as written, and their documents gave no reason
for it. The `}` did not stand below the start of its class there, and it now
does.
