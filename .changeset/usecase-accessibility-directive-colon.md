---
"prettier-plugin-mmd": patch
---

Format an `accTitle:` or `accDescr:` line of a `usecase-beta` diagram whose
directive touches the colon in one run: `accTitle:%%{x}%% T` becomes
`accTitle: %%{x}%% T`, where the first run printed two spaces after the colon.
