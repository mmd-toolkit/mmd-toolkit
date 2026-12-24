---
"prettier-plugin-mmd": minor
---

Print one space before a directive or a hidden `%%{!x}%%` form that touches the
end of a line in architecture, C4, cynefin, eventmodeling, flowchart, swimlane,
Gantt, info, user journey, packet, pie, radar, sequence, timeline, and Wardley
diagrams: `A --> B%%{wrap}%%` is now printed `A --> B %%{wrap}%%`. It was left
touching, unlike a comment at the end of a line, and it stays touching only
where a space would change what mermaid.js draws or make it reject the diagram.
