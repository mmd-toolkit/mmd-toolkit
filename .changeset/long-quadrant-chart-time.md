---
"prettier-plugin-mmd": patch
---

Fix formatting that took many seconds for a `quadrant` chart of a few thousand
lines whose quoted texts span lines, where `;` follows a directive.
