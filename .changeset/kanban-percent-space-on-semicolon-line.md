---
"prettier-plugin-mmd": patch
---

Fix `kanban` formatting that took two runs on a line that holds a `;` and ends
with U+2028 or U+2029 and `%% `: `S[x;]`, U+2028, `%% ` lost the space, and a
second formatting then printed `S[x;] %%`; the line now stays as written.
