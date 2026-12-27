---
"prettier-plugin-mmd": patch
---

Fix an `accTitle:` or `accDescr:` line of a use case diagram that took two
formattings to settle where a no-break space, a U+2028, or a U+2029 stands
before a directive that starts the text: `accTitle:%%{x}%%T` with a no-break
space after the `:` is now printed `accTitle: %%{x}%% T` at once.
