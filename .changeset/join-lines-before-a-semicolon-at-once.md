---
"prettier-plugin-mmd": patch
---

Print on one line a statement with a `;` of a `block`, `flowchart`, `swimlane`,
or `agentflow` diagram where nothing, such as a comment or a directive, keeps
one of its line breaks, and joining all of its lines keeps the labels as they
are: `A["style:#y"]-->`, `B["a;"]-->`, and `C["style:#z;"]` on three lines are
now printed on one line.
