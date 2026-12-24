---
"prettier-plugin-mmd": minor
---

Print one space before a directive that touches the end of a line in
architecture, C4, cynefin, eventmodeling, flowchart, swimlane, Gantt, info, user
journey, packet, pie, radar, sequence, timeline, and Wardley diagrams:
`A --> B%%{wrap}%%` is now printed `A --> B %%{wrap}%%`. In architecture,
cynefin, eventmodeling, info, packet, pie, radar, and Wardley diagrams, a hidden
`%%{!x}%%` form there takes the space too. Such a directive was left touching,
as written, because mermaid.js reads a space before it as part of the line,
which left it unlike a comment at the end of a line. It now stays touching only
where a space would change what mermaid.js draws or make it reject the diagram.
