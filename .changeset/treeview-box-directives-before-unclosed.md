---
"prettier-plugin-mmd": patch
---

Keep the branches of a `treeView` diagram drawn with box characters where a
directive with no `}%%` follows another between two items:
`├── "A" %%{init: {}}%% %%{wrap x "B"` now puts `%%{init: {}}%%%%{wrap x` on a
line of its own, so that `B` stays beside `A` instead of moving under it.
