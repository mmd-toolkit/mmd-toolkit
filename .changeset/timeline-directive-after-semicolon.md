---
"prettier-plugin-mmd": patch
---

Format `timeline` titles and sections in one pass when a directive follows an
ignored `;`, so `accDescr {style:#x} title;%%{init: {}}%%` with `: e` on the
next line becomes `title; %%{init: {}}%% : e` at once instead of on the second
formatting.
