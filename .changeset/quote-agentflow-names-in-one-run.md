---
"prettier-plugin-mmd": patch
---

Remove in one run the quotes of an `agentflow` `flow` or `connector` name where
a directive and then whitespace other than spaces and tabs stand before the
title or data block: `connector "x" %%{a}%%`, a no-break space, and `[T]` is
printed `connector x %%{a}%% ["T"]`. Before, that took two runs, and with U+2028
or U+2029 before a data block or between directives the quotes stayed.
