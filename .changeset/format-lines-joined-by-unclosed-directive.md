---
"prettier-plugin-mmd": minor
---

Format the lines that a directive that is not closed joins in `class` and
`state` diagrams: `A   -->   B %%{wrap foo` before `C   -->   D` becomes
`A --> B`, `%%{wrap foo`, and `C --> D` on lines of their own.
