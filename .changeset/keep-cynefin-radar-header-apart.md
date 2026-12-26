---
"prettier-plugin-mmd": patch
---

Keep a `radar` or `cynefin` header apart from the statement on its line where
removing its colon joined them: after
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%%`,
`radar-beta%%{wrap}%%:axis a["#x;"]` is now printed with a space before `axis`,
instead of a text that mermaid.js rejects.
