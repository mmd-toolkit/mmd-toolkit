---
"prettier-plugin-mmd": patch
---

Join the lines of a `treemap` section or item where a directive ends the line
before or after its `:::`: `"a": 1:::%%{x}%%` with `zz` on the next line is now
printed `"a": 1:::%%{x}%%zz`. 0.11.0 began to join such lines and left this one
apart, because a space in place of the line break makes mermaid.js reject the
diagram, which left the class name on a line away from its `:::`. The two are
now joined with no space, which mermaid.js accepts, and the line still stays
where a comment follows the directive.
