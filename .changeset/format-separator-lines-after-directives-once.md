---
"prettier-plugin-mmd": patch
---

Fix a line break after a directive being joined only by a second formatting
where a U+2028 or U+2029 stands beside the break: in a `block` diagram,
`A --> %%{init: {}}%%`, a line break, U+2028, and `B` are now printed
`A --> %%{init: {}}%% B` at once.
