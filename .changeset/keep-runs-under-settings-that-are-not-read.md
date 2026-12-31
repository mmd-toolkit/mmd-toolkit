---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs in a text where a `white-space` setting is written
as a list, or where mermaid.js may read a setting that the formatter cannot, as
from a frontmatter with a key `[x]`: such a `gantt` `title My    plan` stays
instead of becoming `title My plan`, which drew fewer spaces.
