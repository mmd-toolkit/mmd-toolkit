---
"prettier-plugin-mmd": patch
---

Keep the spaces that another CSS rule written inside a `classDef` can show, in
the class names and shape labels of a `block-beta` diagram and at the ends of
the second description of a state: with
`classDef k :is(& #44;[class*="c  d"]) rect {opacity:0.2!important}`,
`class A c  d` is no longer printed `class A c d`. 0.10.0 took such a rule to
reach no element that the class itself does not, so the run was printed as one
space and the figure lost what the rule styles. Such a rule now counts for the
whole diagram, and a run is still printed as one space where no rule compares
the `class` attribute or keeps spaces, as in `classDef k fill:red`.
