---
"prettier-plugin-mmd": patch
---

Fix formatting of a `cynefin-beta` or `radar-beta` header whose `:` follows a
`%%{` that is not closed: `radar-beta%%{x y:%%{z w%%{wrap}%%axis A` is no longer
rewritten into text that mermaid.js rejects, and
`cynefin-beta%%{x y%%{a}%%:complex "A"` no longer changes again on a second
formatting.
