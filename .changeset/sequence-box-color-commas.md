---
"prettier-plugin-mmd": patch
---

Fix the title of a `box` of a sequence diagram that changed where not every
browser reads its color: `box rgb(5.,2,3) A` no longer becomes
`box rgb(5., 2, 3) A`. Since 0.9.0, such a color got a space after each comma
like any other, but where the browser does not read the color, mermaid.js draws
the whole text of the `box` as its title, with the added spaces. Now only a
color that every browser reads gets them in a `box`, such as
`box rgb(1, 2, 3) A`.
