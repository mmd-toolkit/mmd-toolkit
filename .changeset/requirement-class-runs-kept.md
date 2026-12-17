---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs inside a class of a `requirement` diagram, and
the spaces and tabs at the ends of a class in quotes: `requirement r:::c   d {`
and `r:::c   d` are no longer printed `c d`, and `r:::"  c  "` is no longer
printed `r:::" c "`. 0.6.0 began to print one space there because a class is not
drawn, but mermaid.js compares a class with the names of the `classDef`
statements, so the node of the class `c   d` lost the style of
`classDef "c   d"` once formatting made it `c d`. The runs now stay in a class,
as in the name of a `classDef`, and the spaces at the start and at the end of an
unquoted class are still dropped.
