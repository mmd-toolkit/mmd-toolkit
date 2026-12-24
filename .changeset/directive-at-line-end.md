---
"prettier-plugin-mmd": minor
---

Print one space before a directive that touches the end of a line in flowchart,
swimlane, Gantt, user journey, timeline, sequence, and C4 diagrams:
`A --> B%%{wrap}%%` is now printed `A --> B %%{wrap}%%`. Such a directive was
left touching, since no text follows it on its line, so one line came out in two
forms, with the space and without it. The space is now printed as before a
comment, and a directive stays touching where a space would change what
mermaid.js draws or make it reject the diagram, such as after the id of a
subgraph without a title.
