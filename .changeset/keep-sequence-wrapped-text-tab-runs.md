---
"prettier-plugin-mmd": patch
---

Keep a run of tabs alone between two characters of a text of a `sequenceDiagram`
that mermaid.js wraps, such as the text of a `loop` or an `alt`, or a message
that starts with `wrap:`: `A->>B: wrap: alpha<tab><tab>beta` is no longer
printed with one space between the words. 0.6.0 began to print one space in the
texts of a sequence diagram because mermaid.js draws SVG text without the runs,
but a text that wraps breaks its lines in other places with the tabs than with
one space, so formatting changed the figure. The tabs now stay where the text
wraps, and a run that holds a space, a run at an end of the text, and every run
in a text that does not wrap are still printed as one space.
