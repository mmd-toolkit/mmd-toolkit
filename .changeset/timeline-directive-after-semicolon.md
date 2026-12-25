---
"prettier-plugin-mmd": patch
---

Print `timeline` titles and sections consistently when a directive follows an
ignored `;`, so joining `accDescr {style:#x} title;%%{init: {}}%%` and `: e`
keeps `title;%%{init: {}}%% : e` even on a second formatting.
