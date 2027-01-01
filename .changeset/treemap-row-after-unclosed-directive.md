---
"prettier-plugin-mmd": patch
---

Keep the rows of a `treemap` at their level where a directive with no `}%%`
follows the header: `treemap-beta %%{wrap x "A"` with `"B": 1` on the next line
now puts `"A"` below the header, so that `B` stays beside `A` instead of moving
into it.
