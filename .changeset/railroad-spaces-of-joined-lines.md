---
"prettier-plugin-mmd": patch
---

Print EBNF, ABNF and PEG sequences and choices, EBNF exceptions and IR calls in
a `railroad` rule whose `)` stands on a line of its own in one pass where the
line holds `style`: `(*style*)b=(":"|"#"` followed by `);` becomes
`(*style*)b = (":" | "#");`, where 0.11.0 first left `);` on its line.
