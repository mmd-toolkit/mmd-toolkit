---
"prettier-plugin-mmd": minor
---

Leave the empty items out of the list of an `agentflow` `class` statement:
`class ,A,,B, c` becomes `class A,B c`. Earlier versions kept them as written,
so that formatting changed nothing in the list, but the extra commas name
nothing and look like missing entries. The commas between two items stay, as in
`class A,B c`.
