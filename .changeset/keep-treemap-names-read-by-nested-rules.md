---
"prettier-plugin-mmd": patch
---

Keep the runs of whitespace in the name of a section or a leaf of a `treemap`
where a `classDef` writes another CSS rule inside its own that declares a
`white-space` that keeps them: with
`classDef zz :is(& \,*) {white-space:pre!important}`, `"a  b": 5` is no longer
printed `"a b": 5`.
