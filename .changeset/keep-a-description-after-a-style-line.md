---
"prettier-plugin-mmd": patch
---

Fix `radar-beta` formatting that lost a `;` of an `accDescr` text after an axis
labelled with `style:#` on its line, when a directive ends that line:
`axis a["style:#x"] accDescr %%{x}%%` with `{ D; }` on the next line is now
printed on two lines, `axis a["style:#x"]` and `accDescr%%{x}%%: D;`.
