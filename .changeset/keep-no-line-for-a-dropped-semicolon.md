---
"prettier-plugin-mmd": patch
---

Stop a `;` inside a directive from keeping a `flowchart` or `swimlane` comment
line after a U+2028 or U+2029 on the line of the statement before it where the
diagram ends with a `;`. `A`, U+2028, `%% c`, a line break, `%%{a;}%%`, a line
break, and `;` now formats at once to `A`, `%% c`, and `%%{a;}%%` on lines of
their own, which took 0.11.0 two formattings.
