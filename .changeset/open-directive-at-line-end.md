---
"prettier-plugin-mmd": patch
---

Fix formatting that let a `%%{` that ends a text take the lines after it as a
directive, by keeping the braces, `;`, or quotes that hold it back:
`accDescr {a %%{}` before a message was printed as `accDescr: a %%{`, and now
stays as written.
