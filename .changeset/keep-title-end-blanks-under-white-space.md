---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs at the end of a `title` of a `sequenceDiagram`,
`journey`, or C4 diagram that a declared `white-space` reaches: `title T   `
stays as written. They were removed because `white-space: pre` alone draws the
title the same, but with `text-decoration: underline` or `text-anchor: middle`
beside it the drawing changed.
