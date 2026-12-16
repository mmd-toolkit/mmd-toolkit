---
"prettier-plugin-mmd": patch
---

Print a run of spaces and tabs between the words of a class of an `element` in a
`requirementDiagram` as one space, as a `requirement` already does:
`element e:::c   d {` becomes `element e:::c d {`. A diagram whose settings hold
a selector that compares the whole `class` value, such as `[class*="c d"]`,
keeps the run as written.
