---
"prettier-plugin-mmd": patch
---

Print one space for a U+2028 or U+2029 between a directive and a comment on the
header line of an `ishikawa` diagram: `ishikawa %%{x}%%`, U+2028, `%% c` becomes
`ishikawa %%{x}%% %% c`.
