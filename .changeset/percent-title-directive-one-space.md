---
"prettier-plugin-mmd": minor
---

Print one space before a directive that follows a `%%` at the start of a title
or an accessibility text in `c4`, `flowchart`, `gantt`, `journey`, `sequence`,
`swimlane`, and `timeline` diagrams: `title %%%%{x}%%` becomes
`title %% %%{x}%%`. 0.11.0, which began to print a space before a directive at
the end of a line, left this one touching so that no `%%` would turn into a
comment, although in these texts the space changes nothing that is drawn. These
texts now take the space, and a directive after a `%%` that starts another text,
such as a message, still touches it.
