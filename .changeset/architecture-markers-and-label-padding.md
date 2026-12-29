---
"prettier-plugin-mmd": minor
---

Print the head at the left of an `architecture` edge as `<` and the one at the
right as `>`: `a:B >--< T:b` becomes `a:B <--> T:b`. 0.11.1 kept the written
head characters, since mermaid.js reads only that a head is there, so an arrow
could be written as `>--<`, which points against the heads that it draws. Each
head is now written as it points, and a line without heads stays without them.
