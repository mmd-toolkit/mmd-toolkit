---
"prettier-plugin-mmd": patch
---

Keep the spaces in the class names of a `block-beta` diagram whose `classDef`
nests a CSS rule that compares the `class` attribute: with
`classDef k :is(& #44;[class*="c  d"]) rect {opacity:0.2!important}`,
`class A c  d` is no longer printed `class A c d`.
