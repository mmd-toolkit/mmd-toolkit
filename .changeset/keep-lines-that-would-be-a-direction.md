---
"prettier-plugin-mmd": patch
---

Fix an ER or state statement over several lines that formatting turned into a
direction, which dropped its styles or what it declared: `classDef c`, a line
break, and `direction LR` in a state diagram now keeps the line break instead of
being printed as `classDef c direction LR`.
