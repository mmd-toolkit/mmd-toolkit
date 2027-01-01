---
"prettier-plugin-mmd": patch
---

Remove in one run the quotes of an `agentflow` `flow` or `connector` name that
took two, where a directive and then a no-break space or U+2028 stand before the
title or data block: `connector "x" %%{a}%%`, such a character, and `[T]` is
printed `connector x %%{a}%% ["T"]`.
