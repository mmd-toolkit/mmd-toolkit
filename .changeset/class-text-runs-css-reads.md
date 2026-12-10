---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs inside a class of a `block-beta`, `requirementDiagram`,
or `mindmap` diagram, and around the class and the icon of a `mindmap` node, as
written where the CSS of the diagram can tell them apart: `class A c   d` stays
as it is, not printed `class A c d`, when the `themeCSS` or the `fontFamily` of
the frontmatter or of a directive, or a `classDef` of a `block-beta` diagram,
holds a selector such as `[class*="c d"]`. 0.6.0 began to print the run as one
space, since a browser reads a `class` attribute as words, but such a selector
compares the characters, so the written text and the printed text were drawn in
different colors. A diagram with no such selector in its settings or in its
`classDef`s is printed as before.
