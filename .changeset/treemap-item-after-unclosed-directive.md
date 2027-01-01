---
"prettier-plugin-mmd": patch
---

Keep the statement of a `treemap` that follows a directive with no `}%%` after
an `accDescr {...}` block: `accDescr {d} %%{wrap x "a": 1` is no longer printed
with `"a": 1` on a line of its own, where it became part of the description.
