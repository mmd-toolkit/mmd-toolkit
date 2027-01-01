---
"prettier-plugin-mmd": patch
---

Print an `accDescr` block that a `%%` comment with a `;` follows in its final
form at once, where a second formatting changed it: after `%%{!style}%%`,
`accDescr`, a line break, and `{x} %% :# %%;` become `accDescr: x %% :# %%;`.
