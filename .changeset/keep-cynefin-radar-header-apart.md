---
"prettier-plugin-mmd": patch
---

Keep a `cynefin` or `radar` header readable when removing its colon would join
it to the statement, or a `cynefin` header to a `;`, after directives are
removed: `radar-beta%%{x y:%%{wrap}%%axis a["b;"]` now keeps its colon instead
of printing `radar-beta%%{x y%%{wrap}%%axis a["b;"]`.
