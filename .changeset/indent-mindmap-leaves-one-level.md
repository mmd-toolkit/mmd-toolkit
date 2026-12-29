---
"prettier-plugin-mmd": minor
---

Indent `mindmap` nodes that have no node below them, and whose siblings have
none either, one level under their parent: a child written six characters deeper
than its parent is printed two deeper. The earlier rule kept every written width
because another width can change the thickness of a line, so these nodes stayed
unevenly indented. The new rule moves only the nodes that set no thickness and
keeps the width of every other step.
