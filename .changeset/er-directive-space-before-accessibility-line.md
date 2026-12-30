---
"prettier-plugin-mmd": patch
---

Keep the space between a directive and an `accTitle:` or `accDescr:` that stays
on the line of a closing `end` or `}`: `end %%{init: {}}%% accTitle:` is no
longer printed with the directive touching `accTitle:`.
