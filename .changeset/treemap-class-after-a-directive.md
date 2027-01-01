---
"prettier-plugin-mmd": patch
---

Join the lines of a `treemap` section or item where a directive ends the line
before or after its `:::`: `"a": 1:::%%{x}%%` with `zz` on the next line is now
printed `"a": 1:::%%{x}%%zz`.
