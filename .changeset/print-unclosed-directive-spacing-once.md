---
"prettier-plugin-mmd": patch
---

Stop adding a space at every format between a directive with no `}%%` and the
directive after it: `A %%{wrap:x %%{wrap}%% --> B` now stays as it is, where
each format printed one more space after `x`.
