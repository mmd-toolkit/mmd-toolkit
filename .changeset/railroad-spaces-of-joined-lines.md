---
"prettier-plugin-mmd": patch
---

Print EBNF sequences and IR calls in a `railroad` rule whose `)` stands on a
line of its own in one pass where the line holds `style`: `(*style*)b=(":""#"`
followed by `);` is printed `(*style*)b = (":" "#");`, where the `);` first
stayed on its line.
